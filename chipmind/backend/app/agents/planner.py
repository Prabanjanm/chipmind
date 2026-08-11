from __future__ import annotations

from .base import AgentResult, AgentStatus, BaseAgent


class Planner(BaseAgent):
    name = "planner"

    def run(self, state: object) -> AgentResult:
        constraints = getattr(state, "constraints", {})
        metrics = getattr(state, "metrics", None)
        rtl_context = getattr(state, "rtl_context", {})

        targets = []
        for key in ("timing", "area", "power"):
            metric_attr = "timing_ns" if key == "timing" else ("power_w" if key == "power" else key)
            if key in constraints or (metrics and getattr(metrics, metric_attr, None) is not None):
                targets.append(key)

        plan_data = {
            "analysis_targets": targets or ["timing", "area", "power"],
            "constraints": constraints,
            "modules": rtl_context.get("modules", []),
            "status": "planned",
        }
        return AgentResult(self.name, AgentStatus.SUCCESS, plan_data)


PlannerAgent = Planner
