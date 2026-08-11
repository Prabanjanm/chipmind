import asyncio
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4


class RunStore:
    def __init__(self, root: Path):
        self.root = root

    async def create_run(self) -> dict:
        run_id = f"run_{uuid4().hex[:12]}"

        run_path = self.root / "active" / run_id

        await asyncio.to_thread(
            run_path.mkdir,
            parents=True,
            exist_ok=True,
        )

        return {
            "id": run_id,
            "status": "created",
            "created_at": datetime.now(
                timezone.utc
            ).isoformat(),
            "path": str(run_path),
        }