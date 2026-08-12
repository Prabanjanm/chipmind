from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "ChipMind AI"
    app_env: str = "development"
    debug: bool = True

    gemini_api_key: str = ""

    storage_root: str = "../storage"
    rtl_root: str = "../rtl"
    eda_root: str = "../eda"
    workload_root: str = "../workloads"

    max_optimization_iterations: int = 10
    oss_cad_suite: str
    liberty_file: str = str(
    BASE_DIR
    / "tech"
    / "nangate45"
    / "NangateOpenCellLibrary_typical.lib"
)

    api_v1_prefix: str = "/api/v1"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    @property
    def storage_path(self) -> Path:
        return (BASE_DIR / self.storage_root).resolve()

    @property
    def rtl_path(self) -> Path:
        return (BASE_DIR / self.rtl_root).resolve()

    @property
    def eda_path(self) -> Path:
        return (BASE_DIR / self.eda_root).resolve()

    @property
    def workload_path(self) -> Path:
        return (BASE_DIR / self.workload_root).resolve()


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()