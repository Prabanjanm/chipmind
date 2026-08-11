import asyncio
from pathlib import Path


class FileStore:
    def __init__(self, root: Path):
        self.root = root

    async def initialize(self) -> None:
        await asyncio.to_thread(
            self.root.mkdir,
            parents=True,
            exist_ok=True,
        )

    async def save(
        self,
        relative_path: str,
        content: bytes,
    ) -> Path:

        destination = self.root / relative_path

        await asyncio.to_thread(
            destination.parent.mkdir,
            parents=True,
            exist_ok=True,
        )

        await asyncio.to_thread(
            destination.write_bytes,
            content,
        )

        return destination

    async def read(
        self,
        relative_path: str,
    ) -> bytes:

        path = self.root / relative_path

        return await asyncio.to_thread(
            path.read_bytes
        )

    async def exists(
        self,
        relative_path: str,
    ) -> bool:

        path = self.root / relative_path

        return await asyncio.to_thread(
            path.exists
        )