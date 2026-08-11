from __future__ import annotations

from typing import Any
from pydantic import BaseModel, ConfigDict, Field

from .base import AgentResult


class EDAMetrics(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True, populate_by_name=True)

    area: float | None = None
    timing_ns: float | None = None
    power_w: float | None = None
    congestion: float | None = None

    def __init__(
        self,
        area: float | None = None,
        timing_ns: float | None = None,
        power_w: float | None = None,
        congestion: float | None = None,
        **data: Any,
    ) -> None:
        if area is not None and "area" not in data:
            data["area"] = area
        if timing_ns is not None and "timing_ns" not in data:
            data["timing_ns"] = timing_ns
        if power_w is not None and "power_w" not in data:
            data["power_w"] = power_w
        if congestion is not None and "congestion" not in data:
            data["congestion"] = congestion
        super().__init__(**data)


class AgentState(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True, populate_by_name=True)

    run_id: str
    design_id: str
    rtl_context: dict[str, Any] = Field(default_factory=dict)
    metrics: EDAMetrics = Field(default_factory=EDAMetrics)
    constraints: dict[str, Any] = Field(default_factory=dict)
    agent_outputs: dict[str, AgentResult] = Field(default_factory=dict)
    errors: list[str] = Field(default_factory=list)
    iteration: int = 0
    retry_count: int = 0
    before_metrics: EDAMetrics | None = None

    def __init__(
        self,
        run_id: str | None = None,
        design_id: str | None = None,
        rtl_context: dict[str, Any] | None = None,
        metrics: EDAMetrics | None = None,
        constraints: dict[str, Any] | None = None,
        **data: Any,
    ) -> None:
        if run_id is not None and "run_id" not in data:
            data["run_id"] = run_id
        if design_id is not None and "design_id" not in data:
            data["design_id"] = design_id
        if rtl_context is not None and "rtl_context" not in data:
            data["rtl_context"] = rtl_context
        if metrics is not None and "metrics" not in data:
            data["metrics"] = metrics
        if constraints is not None and "constraints" not in data:
            data["constraints"] = constraints
        super().__init__(**data)

    def record(self, result: AgentResult) -> None:
        self.agent_outputs[result.agent] = result
        if result.error:
            self.errors.append(f"{result.agent}: {result.error}")
