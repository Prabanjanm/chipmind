import asyncio
from pathlib import Path


async def write_file(path: Path, content: bytes) -> None:

    await asyncio.to_thread(
        path.parent.mkdir,
        parents=True,
        exist_ok=True,
    )

    await asyncio.to_thread(
        path.write_bytes,
        content,
    )
