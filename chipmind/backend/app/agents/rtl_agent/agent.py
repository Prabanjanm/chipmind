from __future__ import annotations

from ..base import AgentResult, AgentStatus, BaseAgent


class RTLAgent(BaseAgent):
    name = "rtl"

    def run(self, state: object) -> AgentResult:
        context = state.rtl_context
        modules = context.get("modules", [])
        return AgentResult(self.name, AgentStatus.SUCCESS, {"module_count": len(modules), "modules": modules})
