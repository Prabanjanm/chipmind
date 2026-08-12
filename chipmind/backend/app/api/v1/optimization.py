from fastapi import APIRouter, HTTPException

from app.agents.rtl_agent import RTLAgent
from app.core.config import settings
from app.llm.gemini import GeminiClient, GeminiUnavailableError
from app.schemas.optimization import (
    OptimizationRequest,
    OptimizationResult,
)
from app.services.analysis_service import AnalysisService
from app.services.design_service import design_service
from app.services.equivalence_service import EquivalenceService
from app.services.optimization_service import OptimizationService
from app.storage import file_store, memory_store

router = APIRouter(
    prefix="/optimization",
    tags=["Optimization"],
)


_analysis_service = AnalysisService(
    settings.oss_cad_suite,
    settings.liberty_file,
    settings.default_switching_activity,
    settings.default_clock_frequency_mhz,
    settings.target_area_um2,
    settings.target_delay_ns,
    settings.target_power_mw,
)

_rtl_agent = RTLAgent(
    GeminiClient(
        settings.gemini_api_key,
        settings.gemini_model,
    )
)

_equivalence_service = EquivalenceService(
    settings.oss_cad_suite,
)

optimization_service = OptimizationService(
    _analysis_service,
    _rtl_agent,
    _equivalence_service,
    settings.optimization_min_improvement_pct,
    settings.max_optimization_iterations,
)


@router.post(
    "/designs/{design_id}",
    response_model=OptimizationResult,
)
async def optimize_design(
    design_id: str,
    request: OptimizationRequest,
):
    # -----------------------------------------
    # 1. Find the design
    # -----------------------------------------

    design = await design_service.get_design(design_id)

    # -----------------------------------------
    # 2. Get the current (baseline) RTL
    # -----------------------------------------

    storage_path = design["storage_path"]

    try:
        rtl_content = await file_store.read(storage_path)

    except FileNotFoundError:

        raise HTTPException(
            status_code=404,
            detail="RTL file not found in storage",
        )

    if not rtl_content:
        raise HTTPException(
            status_code=400,
            detail="RTL file is empty",
        )

    # -----------------------------------------
    # 3. Run the Phase 8 optimization workflow
    # -----------------------------------------

    try:
        result = await optimization_service.optimize_design(
            design=design,
            top_module=request.top_module,
            rtl_content=rtl_content,
        )
    except GeminiUnavailableError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        )

    return result


@router.get(
    "/history",
)
async def get_optimization_history(
    design_id: str | None = None,
    project_id: str | None = None,
):
    # -----------------------------------------
    # Every optimization attempt (accepted or
    # rejected) is appended to memory_store by
    # OptimizationService._record(); this just
    # reads it back, newest first.
    # -----------------------------------------

    records = await memory_store.read()

    if design_id:
        records = [
            record
            for record in records
            if record["design_id"] == design_id
        ]

    if project_id:
        records = [
            record
            for record in records
            if record["project_id"] == project_id
        ]

    records = list(reversed(records))

    return {
        "history": records,
        "total": len(records),
    }
