from fastapi import (
    APIRouter,
    File,
    HTTPException,
    UploadFile,
)

from fastapi.responses import FileResponse

from app.parsers.rtl_parser import detect_top_module
from app.schemas.design import (
    DesignListResponse,
    DesignResponse,
)
from app.services.design_service import (
    design_service,
)
from app.storage import file_store
from app.core.config import settings


router = APIRouter(
    prefix="/designs",
    tags=["Designs"],
)


@router.post(
    "/upload",
    response_model=DesignResponse,
)
async def upload_design(
    project_id: str,
    file: UploadFile = File(...),
):

    return await design_service.upload_design(
        project_id=project_id,
        file=file,
    )


@router.get(
    "",
    response_model=DesignListResponse,
)
async def list_designs(
    project_id: str | None = None,
):

    designs = await design_service.list_designs(
        project_id=project_id
    )

    return {
        "designs": designs,
        "total": len(designs),
    }


@router.get(
    "/{design_id}",
    response_model=DesignResponse,
)
async def get_design(
    design_id: str,
):

    return await design_service.get_design(
        design_id
    )


@router.get(
    "/{design_id}/top-module",
)
async def get_top_module_candidates(
    design_id: str,
):
    """
    Scans the uploaded RTL for module declarations and suggests which
    one is the real top module (whichever is never instantiated by
    another module in the file) - a heuristic, same principle as
    Yosys's own `hierarchy -auto-top`. Never fabricates a name: if the
    file has zero or multiple equally-plausible top candidates,
    `suggested_top` is null and the caller must ask the user.
    """

    design = await design_service.get_design(design_id)

    try:
        rtl_content = await file_store.read(design["storage_path"])
    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="RTL file not found in storage",
        )

    rtl_text = rtl_content.decode("utf-8", errors="ignore")

    return detect_top_module(rtl_text)


@router.get(
    "/{design_id}/download",
)
async def download_design(
    design_id: str,
):

    design = await design_service.get_design(
        design_id
    )

    file_path = (
        settings.storage_path
        / design["storage_path"]
    )

    return FileResponse(
        path=file_path,
        filename=design["filename"],
        media_type="text/plain",
    )