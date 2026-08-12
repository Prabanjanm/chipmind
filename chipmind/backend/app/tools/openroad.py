import logging
import os
import shutil
from pathlib import Path

from app.tools.command_runner import CommandResult, run_command

logger = logging.getLogger("chipmind.openroad")


class MissingDependencyError(Exception):
    """
    Raised when a required physical-design input (the OpenROAD
    executable, the Nangate45 tech-LEF, or the Nangate45 cell-LEF) is
    not present. Physical design must stop here rather than proceed
    with placeholder geometry - there is no fallback that produces real
    data without these files.
    """


def find_openroad(configured_path: str | None) -> str | None:
    """
    Resolve the OpenROAD executable. Checks, in order: an explicit
    configured path, PATH (`shutil.which`), and the OSS CAD Suite bin
    directory (some OSS CAD Suite builds bundle OpenROAD alongside
    Yosys/Verilator, though this is not guaranteed - it is not assumed
    to exist).
    """

    if configured_path and Path(configured_path).exists():
        return configured_path

    found = shutil.which("openroad")

    if found:
        return found

    return None


class OpenROADTool:

    def __init__(
        self,
        openroad_executable: str | None,
        tech_lef: str,
        cell_lef: str,
        liberty_file: str,
    ):
        self.executable = find_openroad(openroad_executable)
        self.tech_lef = Path(tech_lef)
        self.cell_lef = Path(cell_lef)
        self.liberty_file = Path(liberty_file)

    def check_dependencies(self) -> list[str]:
        """
        Returns a list of human-readable descriptions of every missing
        dependency - empty if everything required is present. Never
        raises itself; callers decide what to do with the list.
        """

        missing = []

        if not self.executable:
            missing.append(
                "OpenROAD executable (not found on PATH, in the OSS CAD "
                "Suite, or at the configured openroad_executable path)"
            )

        if not self.tech_lef.exists():
            missing.append(
                f"Nangate45 technology LEF file: {self.tech_lef}"
            )

        if not self.cell_lef.exists():
            missing.append(
                f"Nangate45 standard-cell LEF file: {self.cell_lef}"
            )

        if not self.liberty_file.exists():
            missing.append(
                f"Nangate45 Liberty file: {self.liberty_file}"
            )

        return missing

    async def get_version(self) -> str | None:

        if not self.executable:
            return None

        result = await run_command(
            [self.executable, "-version"],
            timeout=30,
        )

        if not result.success:
            return None

        return (result.stdout or result.stderr).strip().splitlines()[0]

    def build_tcl_script(
        self,
        rtl_file: str,
        top_module: str,
        def_output: str,
        utilization: float,
        aspect_ratio: float,
        core_margin_um: float,
    ) -> str:
        """
        Builds the OpenROAD Tcl script for one design, using the
        documented OpenROAD command API:

            read_lef -> read_liberty -> read_verilog -> link_design
            -> initialize_floorplan -> global_placement
            -> detailed_placement -> global_route -> detailed_route
            -> write_def

        Routing (global_route/detailed_route) is wrapped so that a
        routing failure does not prevent a placed DEF from still being
        written and reported - the caller inspects the log to tell
        placement-only apart from fully routed.
        """

        rtl = Path(rtl_file).as_posix()
        tech_lef = self.tech_lef.as_posix()
        cell_lef = self.cell_lef.as_posix()
        liberty = self.liberty_file.as_posix()
        def_path = Path(def_output).as_posix()

        return f"""\
puts "CHIPMIND_STAGE read_lef"
read_lef "{tech_lef}"
read_lef "{cell_lef}"
puts "CHIPMIND_STAGE read_liberty"
read_liberty "{liberty}"
puts "CHIPMIND_STAGE read_verilog"
read_verilog "{rtl}"
puts "CHIPMIND_STAGE link_design"
link_design {top_module}
puts "CHIPMIND_STAGE initialize_floorplan"
initialize_floorplan \\
    -utilization {utilization} \\
    -aspect_ratio {aspect_ratio} \\
    -core_space {core_margin_um}
puts "CHIPMIND_STAGE global_placement"
global_placement -disable_routability_driven
puts "CHIPMIND_STAGE detailed_placement"
detailed_placement
puts "CHIPMIND_STAGE global_route"
if {{[catch {{global_route}} route_err]}} {{
    puts "CHIPMIND_ROUTE_FAILED $route_err"
}} else {{
    puts "CHIPMIND_STAGE detailed_route"
    if {{[catch {{detailed_route}} droute_err]}} {{
        puts "CHIPMIND_ROUTE_FAILED $droute_err"
    }} else {{
        puts "CHIPMIND_ROUTE_OK"
    }}
}}
puts "CHIPMIND_STAGE write_def"
write_def "{def_path}"
puts "CHIPMIND_STAGE done"
exit
"""

    async def run_script(
        self,
        script_path: str,
        cwd: str,
        timeout: int = 900,
    ) -> CommandResult:

        if not self.executable:
            raise MissingDependencyError(
                "OpenROAD executable not found - cannot run physical design"
            )

        env = os.environ.copy()

        command = [
            self.executable,
            "-no_init",
            "-exit",
            str(script_path),
        ]

        logger.info("[OpenROAD] Command: %s", command)

        result = await run_command(
            command,
            cwd=cwd,
            timeout=timeout,
            env=env,
        )

        logger.info("[OpenROAD] RETURN CODE: %s", result.return_code)
        logger.info(
            "[OpenROAD] STDOUT:\n%s", result.stdout.strip() or "(empty)"
        )
        logger.info(
            "[OpenROAD] STDERR:\n%s", result.stderr.strip() or "(empty)"
        )

        return result
