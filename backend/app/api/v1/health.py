from fastapi import APIRouter

from app.core.config import settings
from app.storage import (
    projects_store,
    file_store,
)


router = APIRouter(
    prefix="/health",
    tags=["Health"],
)


@router.get("")
async def health_check():
    storage_ok = (
        settings.storage_path.exists()
        and await file_store.exists(
            "system"
        )
    )

    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
        "storage": (
            "connected"
            if storage_ok
            else "unavailable"
        ),
    }