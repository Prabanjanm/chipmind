from __future__ import annotations

from abc import ABC, abstractmethod

from .schemas import AgentResult, AgentStatus


class BaseAgent(ABC):
    """Small, independently testable agent contract."""

    name = "base"
    optional = False

    def __init__(self, max_retries: int = 1) -> None:
        self.max_retries = max_retries
        self.status = AgentStatus.PENDING

    def execute(self, state: object) -> AgentResult:
        self.status = AgentStatus.RUNNING
        last_error: Exception | None = None
        for attempt in range(1, self.max_retries + 2):
            try:
                result = self.run(state)
                result.attempts = attempt
                self.status = result.status
                return result
            except Exception as exc:  # Agent failures are workflow data, not crashes.
                last_error = exc
        self.status = AgentStatus.FAILED
        return AgentResult(self.name, self.status, error=str(last_error), attempts=self.max_retries + 1)

    @abstractmethod
    def run(self, state: object) -> AgentResult:
        raise NotImplementedError
