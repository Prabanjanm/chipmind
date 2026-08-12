from pydantic import BaseModel


class AnalysisRequest(BaseModel):
    top_module: str


class AnalysisResponse(BaseModel):
    id: str
    design_id: str
    status: str
    validation: dict | None = None
    synthesis: dict | None = None
    timing: dict | None = None
    power: dict | None = None
    ppa: dict | None = None