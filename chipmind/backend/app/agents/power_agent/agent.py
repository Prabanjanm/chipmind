from __future__ import annotations

from ..base import AgentResult, AgentStatus, BaseAgent


class PowerAgent(BaseAgent):
    name = "power"

    def run(self, state: object) -> AgentResult:
        actual, target = state.metrics.power_w, state.constraints.get("power_w")
        if actual is None or target is None:
            return AgentResult(self.name, AgentStatus.UNAVAILABLE, error="power metric or target is missing")
        passed = actual <= target
        return AgentResult(self.name, AgentStatus.SUCCESS, {"passed": passed, "power_w": actual, "target_w": target, "delta_w": actual - target, "recommendations": [] if passed else ["clock gate inactive blocks", "reduce switching activity"]})
