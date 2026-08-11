from pathlib import Path

from app.utils.subprocess import (
    CommandResult,
    run_command,
)


class YosysTool:

    async def synthesize(
        self,
        rtl_file: Path,
        top_module: str,
        output_directory: Path,
    ) -> CommandResult:

        output_directory.mkdir(
            parents=True,
            exist_ok=True,
        )

        netlist = (
            output_directory
            / "netlist.v"
        )

        json_output = (
            output_directory
            / "netlist.json"
        )

        script = f"""
read_verilog {rtl_file}
hierarchy -top {top_module}
proc
opt
memory
opt
techmap
opt
abc
clean
stat
write_verilog {netlist}
write_json {json_output}
"""

        script_file = (
            output_directory
            / "synthesis.ys"
        )

        script_file.write_text(
            script,
            encoding="utf-8",
        )

        command = [
            "yosys",
            "-s",
            str(script_file),
        ]

        return await run_command(
            command,
            timeout=300,
        )


yosys_tool = YosysTool()