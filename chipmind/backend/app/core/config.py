from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "ChipMind AI"
    app_env: str = "development"
    debug: bool = True

    gemini_api_key: str = ""
    gemini_model: str = "gemini-flash-latest"

    # Minimum improvement (%) on the targeted bottleneck metric for an
    # AI-generated RTL candidate to be accepted over the baseline.
    optimization_min_improvement_pct: float = 1.0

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

    default_switching_activity: float = 0.1
    default_clock_frequency_mhz: float = 100.0

    # Physical design (Phase 10): OpenROAD + Nangate45 LEF/tech-LEF.
    # None by default - these are real files/executables this repo does
    # not ship, unlike the Liberty file above. The physical design
    # pipeline must detect their absence and report it clearly rather
    # than run with placeholders.
    openroad_executable: str | None = None
    nangate45_tech_lef: str = str(
        BASE_DIR / "tech" / "nangate45" / "Nangate45_tech.lef"
    )
    nangate45_cell_lef: str = str(
        BASE_DIR / "tech" / "nangate45" / "Nangate45.lef"
    )
    physical_design_utilization: float = 40.0
    physical_design_aspect_ratio: float = 1.0
    physical_design_core_margin_um: float = 2.0

    # Reference PPA budgets used only to rank which objective (power,
    # performance, or area) is closest to its limit for a given design.
    # These are placeholder engineering targets, not a real spec - tune
    # them per project via .env.
    target_area_um2: float = 200.0
    target_delay_ns: float = 5.0
    target_power_mw: float = 10.0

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