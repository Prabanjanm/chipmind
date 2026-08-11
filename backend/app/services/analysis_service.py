from datetime import datetime, timezone
from pathlib import Path

from fastapi import HTTPException

from app.core.config import settings
from app.parsers.synthesis_parser import (
    parse_yosys_stats,
)
from app.services.design_service import (
    design_service,
)
from app.storage import runs_store
from app.tools.verilator import (
    verilator_tool,
)
from app.tools.yosys import yosys_tool
from app.utils.ids import generate_id


class AnalysisService:

    async def analyze_design(
        self,
        design_id: str,
        top_module: str,
    ) -> dict:

        design = await design_service.get_design(
            design_id
        )

        rtl_path = (
            settings.storage_path
            / design["storage_path"]
        )

        if not rtl_path.exists():
            raise HTTPException(
                status_code=404,
                detail="RTL file not found",
            )

        run_id = generate_id("run")

        run_directory = (
            settings.storage_path
            / "runs"
            / "completed"
            / run_id
        )

        run_directory.mkdir(
            parents=True,
            exist_ok=True,
        )

        # --------------------------------
        # 1. Verilator
        # --------------------------------

        verilator_result = (
            await verilator_tool.lint(
                rtl_file=rtl_path,
                top_module=top_module,
            )
        )

        if not verilator_result.success:

            result = {
                "id": run_id,
                "design_id": design_id,
                "status": "failed",
                "stage": "verilator",
                "error": verilator_result.stderr,
                "created_at": datetime.now(
                    timezone.utc
                ).isoformat(),
            }

            await runs_store.append(result)

            return result

        # --------------------------------
        # 2. Yosys
        # --------------------------------

        synthesis_directory = (
            run_directory
            / "synthesis"
        )

        yosys_result = (
            await yosys_tool.synthesize(
                rtl_file=rtl_path,
                top_module=top_module,
                output_directory=synthesis_directory,
            )
        )

        metrics = parse_yosys_stats(
            yosys_result.stdout
        )

        status = (
            "completed"
            if yosys_result.success
            else "failed"
        )

        result = {
            "id": run_id,
            "design_id": design_id,
            "status": status,
            "created_at": datetime.now(
                timezone.utc
            ).isoformat(),

            "verilator": {
                "status": "passed",
                "stdout": verilator_result.stdout,
                "stderr": verilator_result.stderr,
            },

            "synthesis": {
                "status": (
                    "passed"
                    if yosys_result.success
                    else "failed"
                ),
                "metrics": metrics,
                "stdout": yosys_result.stdout,
                "stderr": yosys_result.stderr,
            },

            "artifacts": {
                "run_directory": str(
                    run_directory
                )
            },
        }

        await runs_store.append(result)

        return result


analysis_service = AnalysisService()