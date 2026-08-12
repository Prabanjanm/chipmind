import asyncio
import json
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4


class RunStore:

    def __init__(self, root: Path):
        self.root = root

    async def create_run(
        self,
        project_id: str,
        design_id: str,
    ) -> dict:

        run_id = f"run_{uuid4().hex[:12]}"

        run_path = (
            self.root
            / "active"
            / run_id
        )

        input_path = run_path / "input"
        verilator_path = run_path / "verilator"
        yosys_path = run_path / "yosys"

        await asyncio.gather(
            asyncio.to_thread(
                input_path.mkdir,
                parents=True,
                exist_ok=True,
            ),
            asyncio.to_thread(
                verilator_path.mkdir,
                parents=True,
                exist_ok=True,
            ),
            asyncio.to_thread(
                yosys_path.mkdir,
                parents=True,
                exist_ok=True,
            ),
        )

        return {
            "id": run_id,
            "project_id": project_id,
            "design_id": design_id,
            "status": "created",
            "created_at": datetime.now(
                timezone.utc
            ).isoformat(),
            "path": str(run_path),
        }

    async def save_result(
        self,
        run: dict,
        result: dict,
    ) -> None:

        run_path = Path(run["path"])

        result_path = (
            run_path / "result.json"
        )

        result["completed_at"] = (
            datetime.now(
                timezone.utc
            ).isoformat()
        )

        await asyncio.to_thread(
            result_path.write_text,
            json.dumps(
                result,
                indent=2,
            ),
            encoding="utf-8",
        )

    async def update_status(
        self,
        run: dict,
        status: str,
    ) -> None:

        run["status"] = status

        run_path = Path(run["path"])

        metadata_path = (
            run_path / "run.json"
        )

        await asyncio.to_thread(
            metadata_path.write_text,
            json.dumps(
                run,
                indent=2,
            ),
            encoding="utf-8",
        )