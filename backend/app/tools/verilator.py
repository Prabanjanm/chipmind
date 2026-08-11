from pathlib import Path

from app.utils.subprocess import (
    CommandResult,
    run_command,
)


class VerilatorTool:

    async def lint(
        self,
        rtl_file: Path,
        top_module: str,
    ) -> CommandResult:

        command = [
            "verilator",
            "--lint-only",
            "-Wall",
            "--top-module",
            top_module,
            str(rtl_file),
        ]

        return await run_command(
            command,
            timeout=120,
        )


verilator_tool = VerilatorTool()