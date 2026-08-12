from pydantic import BaseModel


class OptimizationRequest(BaseModel):
    top_module: str


class OptimizationResult(BaseModel):
    id: str
    design_id: str
    project_id: str
    top_module: str
    iteration: int = 0
    max_iterations: int = 1
    bottleneck_targeted: str | None = None
    baseline_rtl: str
    candidate_rtl: str | None = None
    baseline_metrics: dict | None = None
    candidate_metrics: dict | None = None
    candidate_validation: dict | None = None
    equivalence_check: dict | None = None
    decision: str
    reason: str
    new_design_id: str | None = None
    created_at: str
