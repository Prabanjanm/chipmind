from __future__ import annotations

from ..base import AgentResult, AgentStatus, BaseAgent


class AreaAgent(BaseAgent):
    name = "area"

    def run(self, state: object) -> AgentResult:
        actual, target = state.metrics.area, state.constraints.get("area")
        if actual is None or target is None:
            return AgentResult(self.name, AgentStatus.UNAVAILABLE, error="area metric or target is missing")
        passed = actual <= target
        return AgentResult(self.name, AgentStatus.SUCCESS, {"passed": passed, "area": actual, "target": target, "delta": actual - target, "recommendations": [] if passed else ["share common logic", "right-size cells"]})
