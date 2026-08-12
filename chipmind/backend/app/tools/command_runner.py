import asyncio
import os
import subprocess
from dataclasses import dataclass


@dataclass
class CommandResult:
    return_code: int
    stdout: str
    stderr: str
    command: list[str]

    @property
    def success(self) -> bool:
        return self.return_code == 0


def _run_process(
    command: list[str],
    cwd: str | None,
    timeout: int,
    env: dict[str, str] | None,
) -> CommandResult:

    process_env = os.environ.copy()

    if env:
        process_env.update(env)

    try:
        completed = subprocess.run(
            command,
            cwd=cwd,
            env=process_env,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            errors="replace",
            timeout=timeout,
            shell=False,
        )

        return CommandResult(
            return_code=completed.returncode,
            stdout=completed.stdout,
            stderr=completed.stderr,
            command=command,
        )

    except subprocess.TimeoutExpired as exc:

        stdout = (
            exc.stdout.decode(errors="replace")
            if isinstance(exc.stdout, bytes)
            else (exc.stdout or "")
        )

        stderr = (
            exc.stderr.decode(errors="replace")
            if isinstance(exc.stderr, bytes)
            else (exc.stderr or "")
        )

        return CommandResult(
            return_code=-1,
            stdout=stdout,
            stderr=f"Command timed out after {timeout} seconds.\n{stderr}",
            command=command,
        )

    except FileNotFoundError as exc:

        return CommandResult(
            return_code=-1,
            stdout="",
            stderr=str(exc),
            command=command,
        )


async def run_command(
    command: list[str],
    cwd: str | None = None,
    timeout: int = 120,
    env: dict[str, str] | None = None,
) -> CommandResult:

    return await asyncio.to_thread(
        _run_process,
        command,
        cwd,
        timeout,
        env,
    )