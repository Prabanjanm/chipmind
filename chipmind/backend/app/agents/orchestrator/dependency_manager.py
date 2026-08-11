from __future__ import annotations

from ..base import AgentStatus


class DependencyManager:
    dependencies = {
        "rtl": set(), "planner": {"rtl"}, "timing": {"planner"}, "area": {"planner"}, "power": {"planner"},
        "workload": set(), "optimization": {"timing", "area", "power"},
        "verification": {"optimization"},
    }

    def ready_agents(self, statuses: dict[str, AgentStatus]) -> list[str]:
        return [name for name, deps in self.dependencies.items()
                if statuses.get(name, AgentStatus.PENDING) == AgentStatus.PENDING
                and all(statuses.get(dep) == AgentStatus.SUCCESS for dep in deps)]

    def blocked_agents(self, statuses: dict[str, AgentStatus]) -> list[str]:
        bad = {AgentStatus.FAILED, AgentStatus.BLOCKED, AgentStatus.UNAVAILABLE}
        return [name for name, deps in self.dependencies.items()
                if statuses.get(name, AgentStatus.PENDING) == AgentStatus.PENDING
                and any(statuses.get(dep) in bad for dep in deps)]
