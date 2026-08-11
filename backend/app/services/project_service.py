from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.storage import projects_store
from app.utils.ids import generate_id


class ProjectService:

    async def create_project(
        self,
        name: str,
        description: str | None = None,
    ) -> dict:

        projects = await projects_store.read()

        now = datetime.now(timezone.utc)

        project = {
            "id": generate_id("project"),
            "name": name,
            "description": description,
            "created_at": now.isoformat(),
            "updated_at": now.isoformat(),
        }

        projects.append(project)

        await projects_store.write(projects)

        return project

    async def list_projects(self) -> list[dict]:

        return await projects_store.read()

    async def get_project(
        self,
        project_id: str,
    ) -> dict:

        projects = await projects_store.read()

        for project in projects:
            if project["id"] == project_id:
                return project

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    async def delete_project(
        self,
        project_id: str,
    ) -> None:

        projects = await projects_store.read()

        original_count = len(projects)

        projects = [
            project
            for project in projects
            if project["id"] != project_id
        ]

        if len(projects) == original_count:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found",
            )

        await projects_store.write(projects)


project_service = ProjectService()