from fastapi import (
    APIRouter,
    File,
    UploadFile,
)

from fastapi.responses import FileResponse

from app.schemas.design import (
    DesignListResponse,
    DesignResponse,
)
from app.services.design_service import (
    design_service,
)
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