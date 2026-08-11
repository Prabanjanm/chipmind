from __future__ import annotations

from typing import Callable

from ..area_agent import AreaAgent
from ..base import AgentResult, AgentStatus, BaseAgent
from ..optimization_agent import OptimizationAgent
from ..planner import Planner
from ..power_agent import PowerAgent
from ..rtl_agent import RTLAgent
from ..state import AgentState, EDAMetrics
from ..timing_agent import TimingAgent
from ..verification_agent import VerificationAgent
from ..workload_agent import WorkloadAgent
from .dependency_manager import DependencyManager


class Orchestrator:
    """Coordinates agents; EDA execution remains outside this module."""

    def __init__(self, agents: dict[str, BaseAgent] | None = None, max_iterations: int = 3) -> None:
        self.agents = agents or {
            "rtl": RTLAgent(), "planner": Planner(), "timing": TimingAgent(), "area": AreaAgent(), "power": PowerAgent(),
            "workload": WorkloadAgent(), "optimization": OptimizationAgent(), "verification": VerificationAgent(),
        }
        self.dependencies = DependencyManager()
        self.max_iterations = max_iterations

    def create_state(self, run_id: str, design_id: str, metrics: EDAMetrics, constraints: dict[str, object], rtl_context: dict[str, object] | None = None) -> AgentState:
        return AgentState(run_id, design_id, rtl_context or {}, metrics, constraints)

    def plan(self, state: AgentState) -> AgentState:
        self._run_until(state, stop_before="verification")
        return state

    def submit_eda_metrics(self, state: AgentState, metrics: EDAMetrics) -> AgentResult:
        state.before_metrics = state.metrics
        state.metrics = metrics
        state.iteration += 1
        if state.iteration > self.max_iterations:
            result = AgentResult("verification", AgentStatus.FAILED, error="maximum optimization iterations reached")
            state.record(result)
            return result
        result = self.agents["verification"].execute(state)
        state.record(result)
        return result

    def replan_if_needed(self, state: AgentState) -> AgentState:
        verification = state.agent_outputs.get("verification")
        if verification and not verification.data.get("passed") and state.iteration < self.max_iterations:
            for name in ("planner", "timing", "area", "power", "optimization", "verification"):
                state.agent_outputs.pop(name, None)
            self._run_until(state, stop_before="verification")
        return state

    def run_mock_workflow(self) -> AgentState:
        state = self.create_state("mock-run", "mock-design", EDAMetrics(area=8500, timing_ns=8.2, power_w=3.1), {"area": 10000, "timing_ns": 6.0, "power_w": 3.5})
        self.plan(state)
        self.submit_eda_metrics(state, state.metrics)
        return state

    def _run_until(self, state: AgentState, stop_before: str) -> None:
        statuses = {name: result.status for name, result in state.agent_outputs.items()}
        while True:
            blocked = self.dependencies.blocked_agents(statuses)
            for name in blocked:
                result = AgentResult(name, AgentStatus.BLOCKED, error="required dependency failed or unavailable")
                state.record(result); statuses[name] = result.status
            if blocked:
                # Re-evaluate so transitive dependents are also marked BLOCKED.
                continue
            ready = [name for name in self.dependencies.ready_agents(statuses) if name != stop_before]
            if not ready:
                return
            for name in ready:
                result = self.agents[name].execute(state)
                state.record(result); statuses[name] = result.status
