import json
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4


class RunService:

    def __init__(self, storage_root: str = "storage"):
        self.storage_root = Path(storage_root)

    def create_run(self, project_id: str) -> tuple[str, Path]:

        run_id = f"run_{uuid4().hex[:8]}"

        run_dir = (
            self.storage_root
            / "projects"
            / project_id
            / "runs"
            / run_id
        )

        (run_dir / "input").mkdir(
            parents=True,
            exist_ok=True,
        )

        (run_dir / "yosys").mkdir(
            parents=True,
            exist_ok=True,
        )

        (run_dir / "verilator").mkdir(
            parents=True,
            exist_ok=True,
        )

        return run_id, run_dir

    def save_result(
        self,
        run_dir: Path,
        result: dict,
    ):

        result["completed_at"] = (
            datetime.now(timezone.utc).isoformat()
        )

        result_file = run_dir / "result.json"

        result_file.write_text(
            json.dumps(
                result,
                indent=2,
            ),
            encoding="utf-8",
        )