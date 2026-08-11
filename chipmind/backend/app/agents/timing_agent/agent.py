from __future__ import annotations

from ..base import AgentResult, AgentStatus, BaseAgent


class TimingAgent(BaseAgent):
    name = "timing"

    def run(self, state: object) -> AgentResult:
        actual = state.metrics.timing_ns
        target = state.constraints.get("timing_ns")
        if actual is None or target is None:
            return AgentResult(self.name, AgentStatus.UNAVAILABLE, error="timing metric or target is missing")
        passed = actual <= target
        return AgentResult(self.name, AgentStatus.SUCCESS, {
            "passed": passed, "timing_ns": actual, "target_ns": target,
            "slack_ns": target - actual,
            "critical_path": state.rtl_context.get("critical_path"),
            "recommendations": [] if passed else ["pipeline critical logic", "reduce fanout", "retime registers"],
        })
