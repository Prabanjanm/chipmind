from __future__ import annotations

from ..base import AgentResult, AgentStatus, BaseAgent


class VerificationAgent(BaseAgent):
    name = "verification"

    def run(self, state: object) -> AgentResult:
        checks = {
            "area": self._check(state.metrics.area, state.constraints.get("area")),
            "timing": self._check(state.metrics.timing_ns, state.constraints.get("timing_ns")),
            "power": self._check(state.metrics.power_w, state.constraints.get("power_w")),
        }
        failed = [name for name, passed in checks.items() if passed is False]
        unavailable = [name for name, passed in checks.items() if passed is None]
        passed = not failed and not unavailable
        return AgentResult(self.name, AgentStatus.SUCCESS, {
            "passed": passed, "checks": checks,
            "reason": "all constraints met" if passed else "failed: " + ", ".join(failed + unavailable),
            "before_metrics": self._metrics_dict(state.before_metrics),
            "after_metrics": self._metrics_dict(state.metrics),
        })

    @staticmethod
    def _check(actual: float | None, target: float | None) -> bool | None:
        return None if actual is None or target is None else actual <= target

    @staticmethod
    def _metrics_dict(metrics: object | None) -> dict[str, float | None] | None:
        if metrics is None:
            return None
        return {"area": metrics.area, "timing_ns": metrics.timing_ns, "power_w": metrics.power_w, "congestion": metrics.congestion}
