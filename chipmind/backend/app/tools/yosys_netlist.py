import os
from pathlib import Path

from app.tools.command_runner import run_command


class YosysNetlistTool:
    """
    Produces a gate-level, Nangate45-mapped Verilog netlist for
    OpenROAD's `read_verilog` - OpenROAD's placer/router needs an
    already technology-mapped netlist, not the original behavioral
    RTL, matching the flow's Yosys -> ABC -> Nangate45 -> OpenROAD
    ordering.

    Deliberately separate from `app.tools.yosys.YosysTool` (used by the
    existing Phase 1-7 analysis pipeline) rather than extending it, so
    the physical design pipeline cannot affect that tool's behavior.
    Runs the same synthesis recipe (techmap + ABC + Nangate45 liberty)
    but writes a gate-level Verilog netlist instead of a JSON netlist.
    """

    def __init__(self, oss_cad_suite: str):
        self.root = Path(oss_cad_suite)
        self.yosys = self.root / "bin" / "yosys.exe"
        self.bin_dir = self.root / "bin"
        self.lib_dir = self.root / "lib"

    async def synthesize_netlist(
        self,
        rtl_file: str,
        top_module: str,
        liberty_file: str,
        netlist_output: str,
        cwd: str | None = None,
    ):

        rtl = Path(rtl_file)
        liberty = Path(liberty_file)
        output = Path(netlist_output)

        if not self.yosys.exists():
            raise FileNotFoundError(f"Yosys not found: {self.yosys}")

        if not rtl.exists():
            raise FileNotFoundError(f"RTL file not found: {rtl}")

        if not liberty.exists():
            raise FileNotFoundError(f"Liberty file not found: {liberty}")

        output.parent.mkdir(parents=True, exist_ok=True)

        env = os.environ.copy()
        env["YOSYSHQ_ROOT"] = str(self.root)
        env["PATH"] = (
            str(self.bin_dir)
            + os.pathsep
            + str(self.lib_dir)
            + os.pathsep
            + env.get("PATH", "")
        )

        script = (
            f'read_verilog "{rtl.as_posix()}"; '
            f"hierarchy -top {top_module}; "
            "proc; opt; techmap; opt; "
            f'abc -liberty "{liberty.as_posix()}"; '
            "flatten; "
            f'write_verilog -noattr "{output.as_posix()}"; '
            "stat"
        )

        command = [str(self.yosys), "-p", script]

        return await run_command(command, cwd=cwd, env=env, timeout=180)
