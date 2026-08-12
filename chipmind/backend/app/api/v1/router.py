from fastapi import APIRouter

from app.api.v1.health import router as health_router
from app.api.v1.projects import router as projects_router
from app.api.v1.designs import router as designs_router
from app.api.v1.analysis import router as analysis_router
from app.api.v1.optimization import router as optimization_router
from app.api.v1.physical import router as physical_router


api_router = APIRouter()


api_router.include_router(
    health_router
)

api_router.include_router(
    projects_router
)

api_router.include_router(
    designs_router
)

api_router.include_router(
    analysis_router
)

api_router.include_router(
    optimization_router
)

api_router.include_router(
    physical_router
)