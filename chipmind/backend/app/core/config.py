from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    app_name: str = "ChipMind AI"
    app_env: str = "development"
    debug: bool = True
    cors_origins: list[str] = Field(default_factory=lambda: [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ])

    gemini_api_key: str = ""
    gemini_model: str = "gemini-flash-latest"

    storage_root: str = "../storage"
    rtl_root: str = "../rtl"
    eda_root: str = "../eda"
    workload_root: str = "../workloads"

    max_optimization_iterations: int = 10

    api_v1_prefix: str = "/api/v1"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @field_validator("debug", mode="before")
    @classmethod
    def parse_debug(cls, value: object) -> object:
        if isinstance(value, str) and value.lower() in {"release", "production", "prod"}:
            return False
        return value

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
