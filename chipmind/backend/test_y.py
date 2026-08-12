import asyncio
import os

from app.core.config import settings
from pathlib import Path

async def main():

  

    root = Path(settings.oss_cad_suite)

    yosys = root / "bin" / "yosys.exe"

    env = os.environ.copy()

    env["YOSYSHQ_ROOT"] = str(root)

    env["PATH"] = (
        f"{root / 'bin'};"
        f"{root / 'lib'};"
        f"{env.get('PATH', '')}"
    )

    print("Yosys:")
    print(yosys)

    print("\nYOSYSHQ_ROOT:")
    print(env["YOSYSHQ_ROOT"])

    print("\nPATH beginning:")
    print(env["PATH"][:500])

    process = await asyncio.create_subprocess_exec(
        str(yosys),
        "--version",
        cwd=str(root),
        env=env,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )

    stdout, stderr = await process.communicate()

    print("\nRETURN CODE:")
    print(process.returncode)

    print("\nSTDOUT:")
    print(stdout.decode(errors="replace"))

    print("\nSTDERR:")
    print(stderr.decode(errors="replace"))


if __name__ == "__main__":
    asyncio.run(main())