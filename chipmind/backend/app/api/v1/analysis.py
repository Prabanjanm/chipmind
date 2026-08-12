import logging
from pathlib import Path

from fastapi import APIRouter, HTTPException

from app.core.config import settings
from app.schemas.analysis import (
    AnalysisRequest,
    AnalysisResponse,
)
from app.services.analysis_service import AnalysisService
from app.services.design_service import (
    design_service,
)
from app.storage import (
    file_store,
    run_store,
)

logger = logging.getLogger("chipmind.api.analysis")

router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"],
)


analysis_service = AnalysisService(
    settings.oss_cad_suite,
    settings.liberty_file,
    settings.default_switching_activity,
    settings.default_clock_frequency_mhz,
    settings.target_area_um2,
    settings.target_delay_ns,
    settings.target_power_mw,
)

@router.post("/test")
async def run_test_analysis():

    rtl_file = (
        settings.oss_cad_suite
        + r"\test_chip\alu.v"
    )

    result = await analysis_service.analyze(
        rtl_file=rtl_file,
        top_module="alu",
        work_dir=settings.oss_cad_suite,
    )

    if result["status"] == "failed":
        raise HTTPException(
            status_code=400,
            detail=result,
        )

    return result


@router.post(
    "/designs/{design_id}",
    response_model=AnalysisResponse,
)
async def analyze_design(
    design_id: str,
    request: AnalysisRequest,
):
    logger.info(
        "POST /analysis/designs/%s reached (top_module=%s)",
        design_id,
        request.top_module,
    )

    # -----------------------------------------
    # 1. Find the design
    # -----------------------------------------

    try:
        design = await design_service.get_design(
            design_id
        )
    except HTTPException as exc:
        logger.warning(
            "POST /analysis/designs/%s - design lookup failed: %s",
            design_id,
            exc.detail,
        )
        raise

    project_id = design["project_id"]

    # -----------------------------------------
    # 2. Get the uploaded RTL
    # -----------------------------------------

    storage_path = design["storage_path"]

    try:
        rtl_content = await file_store.read(
            storage_path
        )

    except FileNotFoundError:

        logger.warning(
            "POST /analysis/designs/%s - RTL file not found: %s",
            design_id,
            storage_path,
        )
        raise HTTPException(
            status_code=404,
            detail="RTL file not found in storage",
        )

    if not rtl_content:
        logger.warning(
            "POST /analysis/designs/%s - RTL file is empty: %s",
            design_id,
            storage_path,
        )
        raise HTTPException(
            status_code=400,
            detail="RTL file is empty",
        )

    # -----------------------------------------
    # 3. Create analysis run
    # -----------------------------------------

    run = await run_store.create_run(
        project_id=project_id,
        design_id=design_id,
    )

    run_path = Path(run["path"])

    # -----------------------------------------
    # 4. Copy RTL into isolated run directory
    # -----------------------------------------

    input_path = (
        run_path
        / "input"
        / design["filename"]
    )

    await __write_file(
        input_path,
        rtl_content,
    )

    # -----------------------------------------
    # 5. Run Verilator + Yosys
    # -----------------------------------------

    result = await analysis_service.analyze(
        rtl_file=str(input_path),
        top_module=request.top_module,
        work_dir=str(run_path),
        design_id=design_id,
        project_id=project_id,
    )

    # -----------------------------------------
    # 6. Update run status
    # -----------------------------------------

    if result["status"] == "completed":

        await run_store.update_status(
            run,
            "completed",
        )

    else:

        await run_store.update_status(
            run,
            "failed",
        )

    # -----------------------------------------
    # 7. Save result
    # -----------------------------------------

    result["run_id"] = run["id"]
    result["design_id"] = design_id

    await run_store.save_result(
        run,
        result,
    )

    # -----------------------------------------
    # 8. Return result
    # -----------------------------------------

    return {
        "id": run["id"],
        "design_id": design_id,
        "status": result["status"],
        "validation": result.get(
            "validation"
        ),
        "synthesis": result.get(
            "synthesis"
        ),
        "timing": result.get(
            "timing"
        ),
        "power": result.get(
            "power"
        ),
        "ppa": result.get(
            "ppa"
        ),
    }


async def __write_file(
    path: Path,
    content: bytes,
) -> None:

    await __import__("asyncio").to_thread(
        path.parent.mkdir,
        parents=True,
        exist_ok=True,
    )

    await __import__("asyncio").to_thread(
        path.write_bytes,
        content,
    )