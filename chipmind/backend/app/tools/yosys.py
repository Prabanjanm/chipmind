import os
from pathlib import Path

from app.tools.command_runner import run_command


class YosysTool:

    def __init__(self, oss_cad_suite: str):

        self.root = Path(oss_cad_suite)

        self.yosys = (
            self.root
            / "bin"
            / "yosys.exe"
        )

        self.bin_dir = (
            self.root / "bin"
        )

        self.lib_dir = (
            self.root / "lib"
        )

    async def synthesize(
        self,
        rtl_file: str,
        top_module: str,
        cwd: str | None = None,
        netlist_json: str | None = None,
    ):

        rtl = Path(rtl_file)

        liberty = (
            Path(__file__).resolve()
            .parents[2]
            / "tech"
            / "nangate45"
            / "NangateOpenCellLibrary_typical.lib"
        )

        if not self.yosys.exists():
            raise FileNotFoundError(
                f"Yosys not found: {self.yosys}"
            )

        if not rtl.exists():
            raise FileNotFoundError(
                f"RTL file not found: {rtl}"
            )

        if not liberty.exists():
            raise FileNotFoundError(
                f"Liberty file not found: {liberty}"
            )

        # -----------------------------------------
        # Windows / OSS CAD Suite environment
        # -----------------------------------------

        env = os.environ.copy()

        env["YOSYSHQ_ROOT"] = str(
            self.root
        )

        env["PATH"] = (
            str(self.bin_dir)
            + os.pathsep
            + str(self.lib_dir)
            + os.pathsep
            + env.get("PATH", "")
        )

        # -----------------------------------------
        # Yosys synthesis + Nangate45 mapping
        # -----------------------------------------

        write_json_stage = ""

        if netlist_json:

            netlist_path = Path(netlist_json)

            netlist_path.parent.mkdir(
                parents=True,
                exist_ok=True,
            )

            write_json_stage = (
                f'write_json "{netlist_path}"; '
            )

        script = (
            f'read_verilog "{rtl}"; '
            f"hierarchy -top {top_module}; "
            "proc; "
            "opt; "
            "techmap; "
            "opt; "
            f'abc -liberty "{liberty}"; '
            f"{write_json_stage}"
            "stat"
        )

        command = [
            str(self.yosys),
            "-p",
            script,
        ]

        return await run_command(
            command,
            cwd=cwd,
            env=env,
        )