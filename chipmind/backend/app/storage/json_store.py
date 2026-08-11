import asyncio
import json
from pathlib import Path
from typing import Any


class JSONStore:
    def __init__(self, path: Path):
        self.path = path
        self._lock = asyncio.Lock()

    async def initialize(self) -> None:
        await asyncio.to_thread(self._initialize_sync)

    def _initialize_sync(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)

        if not self.path.exists():
            self.path.write_text(
                json.dumps([], indent=2),
                encoding="utf-8",
            )

    async def read(self) -> Any:
        async with self._lock:
            return await asyncio.to_thread(self._read_sync)

    def _read_sync(self) -> Any:
        if not self.path.exists():
            return []

        content = self.path.read_text(encoding="utf-8")

        if not content.strip():
            return []

        return json.loads(content)

    async def write(self, data: Any) -> None:
        async with self._lock:
            await asyncio.to_thread(
                self._write_sync,
                data,
            )

    def _write_sync(self, data: Any) -> None:
        self.path.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        self.path.write_text(
            json.dumps(
                data,
                indent=2,
                ensure_ascii=False,
            ),
            encoding="utf-8",
        )

    async def append(self, item: Any) -> None:
        async with self._lock:
            data = await asyncio.to_thread(
                self._read_sync
            )

            if not isinstance(data, list):
                raise ValueError(
                    f"{self.path} does not contain a JSON list"
                )

            data.append(item)

            await asyncio.to_thread(
                self._write_sync,
                data,
            )