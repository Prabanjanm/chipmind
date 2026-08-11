from fastapi import APIRouter

from app.schemas.analysis import (
    AnalysisRequest,
)
from app.services.analysis_service import (
    analysis_service,
)


router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"],
)


@router.post(
    "/{design_id}"
)
async def analyze_design(
    design_id: str,
    payload: AnalysisRequest,
):

    return await analysis_service.analyze_design(
        design_id=design_id,
        top_module=payload.top_module,
    )