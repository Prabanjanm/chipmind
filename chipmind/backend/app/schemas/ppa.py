from pydantic import BaseModel


class PPASummaryMetrics(BaseModel):
    area_um2: float
    delay_ns: float
    logic_depth: int
    leakage_power_mw: float
    dynamic_power_mw: float
    total_power_mw: float


class PPATargets(BaseModel):
    area_um2: float
    delay_ns: float
    power_mw: float


class PPAUtilization(BaseModel):
    area: float
    timing: float
    power: float


class PPAResult(BaseModel):
    status: str
    summary: PPASummaryMetrics | None = None
    targets: PPATargets | None = None
    utilization: PPAUtilization | None = None
    bottleneck: str | None = None
    ranking: list[str] | None = None
    error: str | None = None
