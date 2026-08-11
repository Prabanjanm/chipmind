from __future__ import annotations

from ..base import AgentResult, AgentStatus, BaseAgent


class WorkloadAgent(BaseAgent):
    name = "workload"
    optional = True

    def run(self, state: object) -> AgentResult:
        return AgentResult(self.name, AgentStatus.UNAVAILABLE, {"metrics": {}}, "workload metrics are not integrated")
