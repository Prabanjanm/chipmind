from pathlib import Path

from app.tools.command_runner import CommandResult, run_command


class VerilatorTool:

    def __init__(self, oss_cad_suite: str):
        self.root = Path(oss_cad_suite)

        self.executable = (
            self.root / "bin" / "verilator_bin.exe"
        )

        self.verilator_root = (
            self.root / "share" / "verilator"
        )

        self.include_dir = (
            self.verilator_root / "include"
        )

    async def lint(
        self,
        rtl_file: str,
        cwd: str | None = None,
    ) -> CommandResult:

        env = {
            "YOSYSHQ_ROOT": str(self.root),
            "VERILATOR_ROOT": str(self.verilator_root),
            "PATH": (
                f"{self.root / 'bin'};"
                f"{self.root / 'lib'};"
                f"{self.root / 'bin'};"
                f"{self.root / 'lib'};"
                + __import__("os").environ.get("PATH", "")
            ),
        }

        command = [
            str(self.executable),
            "--lint-only",
            "-Wall",
            # DECLFILENAME is a file-organization convention (source
            # filename must match its module name) - irrelevant here,
            # since ChipMind manages upload naming/versioning
            # independently of Verilog module names. Under -Wall this
            # is otherwise promoted to a fatal error, which would fail
            # lint for any legitimately valid RTL uploaded under a
            # filename that doesn't happen to match its module name.
            "-Wno-DECLFILENAME",
            f"-I{self.include_dir}",
            rtl_file,
        ]

        return await run_command(
            command=command,
            cwd=cwd,
            timeout=120,
            env=env,
        )