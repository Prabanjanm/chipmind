from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field, field_validator


class OptimizationDecision(BaseModel):
    action: Literal["OPTIMIZE"] = "OPTIMIZE"
    strategy: str = Field(..., min_length=1)
    priority: str = Field(..., min_length=1)
    parameters: dict[str, Any] = Field(default_factory=dict)
    reason: str = Field(..., min_length=1)

    @field_validator("strategy", "priority", "reason")
    @classmethod
    def check_non_empty(cls, v: str) -> str:
        if not isinstance(v, str) or not v.strip():
            raise ValueError("Field must be a non-empty string")
        return v


OptimizationResponse = OptimizationDecision
