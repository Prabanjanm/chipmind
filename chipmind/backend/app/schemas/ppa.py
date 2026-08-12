from pydantic import BaseModel


class AreaMetrics(BaseModel):
    wires: int
    wire_bits: int
    public_wires: int
    public_wire_bits: int
    ports: int
    port_bits: int
    cells: int


class TimingMetrics(BaseModel):
    critical_path: float | None = None
    max_frequency: float | None = None


class PowerMetrics(BaseModel):
    estimated_power: float | None = None


class PPAMetrics(BaseModel):
    area: AreaMetrics
    timing: TimingMetrics
    power: PowerMetrics