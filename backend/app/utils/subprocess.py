import asyncio
from dataclasses import dataclass


@dataclass
class CommandResult:
    command: list[str]
    return_code: int
    stdout: str
    stderr: str

    @property
    def success(self) -> bool:
        return self.return_code == 0


async def run_command(
    command: list[str],
    cwd: str | None = None,
    timeout: int = 300,
) -> CommandResult:

    process = await asyncio.create_subprocess_exec(
        *command,
        cwd=cwd,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )

    try:
        stdout, stderr = await asyncio.wait_for(
            process.communicate(),
            timeout=timeout,
        )

    except asyncio.TimeoutError:
        process.kill()

        await process.wait()

        raise TimeoutError(
            f"Command timed out: {' '.join(command)}"
        )

    return CommandResult(
        command=command,
        return_code=process.returncode,
        stdout=stdout.decode(
            errors="replace"
        ),
        stderr=stderr.decode(
            errors="replace"
        ),
    )