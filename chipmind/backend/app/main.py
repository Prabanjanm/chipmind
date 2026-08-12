import asyncio
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(
        asyncio.WindowsProactorEventLoopPolicy()
    )

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.logging import configure_logging
from app.storage import initialize_storage


@asynccontextmanager
async def lifespan(app: FastAPI):

    configure_logging()

    await initialize_storage()

    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description=(
        "Autonomous AI Chip Design "
        "and Optimization Platform"
    ),
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(
    api_router,
    prefix=settings.api_v1_prefix,
)


@app.get("/")
async def root():

    return {
        "name": settings.app_name,
        "status": "running",
        "version": "0.1.0",
    }