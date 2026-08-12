import json
import logging
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, HTTPException

from app.core.config import settings
from app.schemas.physical import PhysicalDesignRequest, PhysicalDesignResult
from app.services.design_service import design_service
from app.services.physical_design_service import (
    PhysicalDesignError,
    PhysicalDesignService,
)
from app.storage import file_store, physical_store, run_store
from app.tools.openroad import MissingDependencyError
from app.utils.ids import generate_id

logger = logging.getLogger("chipmind.api.physical")

router = APIRouter(
    prefix="/physical",
    tags=["Physical Design"],
)

physical_design_service = PhysicalDesignService(
    settings.oss_cad_suite,
    settings.liberty_file,
    settings.openroad_executable,
    settings.nangate45_tech_lef,
    settings.nangate45_cell_lef,
    settings.physical_design_utilization,
    settings.physical_design_aspect_ratio,
    settings.physical_design_core_margin_um,
)


async def __write_file(path: Path, content: bytes) -> None:
    import asyncio

    await asyncio.to_thread(path.parent.mkdir, parents=True, exist_ok=True)
    await asyncio.to_thread(path.write_bytes, content)


@router.post(
    "/designs/{design_id}",
    response_model=PhysicalDesignResult,
)
async def run_physical_design(
    design_id: str,
    request: PhysicalDesignRequest,
):
    logger.info(
        "POST /physical/designs/%s reached (top_module=%s)",
        design_id,
        request.top_module,
    )

    design = await design_service.get_design(design_id)
    project_id = design["project_id"]

    try:
        rtl_content = await file_store.read(design["storage_path"])
    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="RTL file not found in storage",
        )

    if not rtl_content:
        raise HTTPException(status_code=400, detail="RTL file is empty")

    run = await run_store.create_run(
        project_id=project_id,
        design_id=design_id,
    )

    run_path = Path(run["path"])
    input_path = run_path / "input" / design["filename"]

    await __write_file(input_path, rtl_content)

    record: dict = {
        "id": generate_id("phys"),
        "design_id": design_id,
        "project_id": project_id,
        "top_module": request.top_module,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    try:
        result = await physical_design_service.run(
            design_id=design_id,
            top_module=request.top_module,
            rtl_file=str(input_path),
            work_dir=str(run_path),
        )
        record.update(result)

    except MissingDependencyError as exc:
        record.update({"status": "failed", "error": str(exc)})
        await physical_store.append(record)
        raise HTTPException(status_code=503, detail=str(exc))

    except PhysicalDesignError as exc:
        record.update({"status": "failed", "error": str(exc)})
        await physical_store.append(record)
        raise HTTPException(status_code=422, detail=str(exc))

    await physical_store.append(record)

    return record


@router.get(
    "/designs/{design_id}/layout",
)
async def get_physical_layout(design_id: str):

    records = await physical_store.read()

    matching = [
        r
        for r in records
        if r["design_id"] == design_id and r.get("status") == "completed"
    ]

    if not matching:
        raise HTTPException(
            status_code=404,
            detail=(
                "No physical layout available for this design yet. "
                "Run physical design first."
            ),
        )

    latest = matching[-1]
    json_path = Path(latest["json_path"])

    if not json_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Physical layout JSON file is missing on disk",
        )

    return json.loads(json_path.read_text(encoding="utf-8"))
