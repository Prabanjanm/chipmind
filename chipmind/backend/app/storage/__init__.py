from pathlib import Path

from app.core.config import settings
from app.storage.file_store import FileStore
from app.storage.json_store import JSONStore
from app.storage.run_store import RunStore


projects_store = JSONStore(
    settings.storage_path
    / "system"
    / "projects.json"
)

designs_store = JSONStore(
    settings.storage_path
    / "system"
    / "designs.json"
)

runs_store = JSONStore(
    settings.storage_path
    / "system"
    / "runs.json"
)

memory_store = JSONStore(
    settings.storage_path
    / "memory"
    / "optimization_memory.json"
)

knowledge_store = JSONStore(
    settings.storage_path
    / "memory"
    / "knowledge.json"
)

physical_store = JSONStore(
    settings.storage_path
    / "system"
    / "physical.json"
)

file_store = FileStore(
    settings.storage_path
)

run_store = RunStore(
    settings.storage_path
)


async def initialize_storage() -> None:
    await projects_store.initialize()
    await designs_store.initialize()
    await runs_store.initialize()
    await memory_store.initialize()
    await knowledge_store.initialize()
    await physical_store.initialize()

    await file_store.initialize()

    directories = [
        "projects",
        "designs/uploads",
        "designs/generated",
        "runs/active",
        "runs/completed",
        "runs/failed",
        "reports/synthesis",
        "reports/timing",
        "reports/power",
        "reports/area",
        "visualizations/rtl",
        "visualizations/netlist",
        "visualizations/floorplan",
        "visualizations/timing",
        "workloads/binaries",
        "workloads/results",
        "workloads/screenshots",
    ]

    for directory in directories:
        path = settings.storage_path / directory

        await __mkdir(path)


async def __mkdir(path: Path) -> None:
    import asyncio

    await asyncio.to_thread(
        path.mkdir,
        parents=True,
        exist_ok=True,
    )