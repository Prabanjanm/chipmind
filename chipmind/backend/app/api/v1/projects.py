from fastapi import APIRouter, status

from app.schemas.project import (
    ProjectCreate,
    ProjectResponse,
)
from app.services.project_service import (
    project_service,
)


router = APIRouter(
    prefix="/projects",
    tags=["Projects"],
)


@router.post(
    "",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_project(
    payload: ProjectCreate,
):

    return await project_service.create_project(
        name=payload.name,
        description=payload.description,
    )


@router.get(
    "",
    response_model=list[ProjectResponse],
)
async def list_projects():

    return await project_service.list_projects()


@router.get(
    "/{project_id}",
    response_model=ProjectResponse,
)
async def get_project(
    project_id: str,
):

    return await project_service.get_project(
        project_id
    )


@router.delete(
    "/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_project(
    project_id: str,
):

    await project_service.delete_project(
        project_id
    )