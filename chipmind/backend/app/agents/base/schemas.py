from __future__ import annotations

from enum import Enum
from typing import Any
from pydantic import BaseModel, ConfigDict, Field


class AgentStatus(str, Enum):
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"
    UNAVAILABLE = "UNAVAILABLE"
    BLOCKED = "BLOCKED"


class AgentResult(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True, populate_by_name=True)

    agent: str
    status: AgentStatus
    data: dict[str, Any] = Field(default_factory=dict)
    error: str | None = None
    attempts: int = 1

    def __init__(
        self,
        agent: str | None = None,
        status: AgentStatus | None = None,
        data: dict[str, Any] | None = None,
        error: str | None = None,
        attempts: int | None = None,
        **kw: Any,
    ) -> None:
        if agent is not None and "agent" not in kw:
            kw["agent"] = agent
        if status is not None and "status" not in kw:
            kw["status"] = status
        if data is not None and "data" not in kw:
            kw["data"] = data
        if error is not None and "error" not in kw:
            kw["error"] = error
        if attempts is not None and "attempts" not in kw:
            kw["attempts"] = attempts
        super().__init__(**kw)
