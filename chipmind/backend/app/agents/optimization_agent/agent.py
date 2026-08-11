from __future__ import annotations

from ...llm import GeminiClient
from ..base import AgentResult, AgentStatus, BaseAgent
from .prompts import optimization_prompt


class OptimizationAgent(BaseAgent):
    name = "optimization"

    def __init__(self, client: GeminiClient | None = None, **kwargs: object) -> None:
        super().__init__(**kwargs)
        self.client = client or GeminiClient()

    def run(self, state: object) -> AgentResult:
        analyses = {name: value.data for name, value in state.agent_outputs.items() if name in {"timing", "area", "power"}}
        failing = [name for name, data in analyses.items() if not data.get("passed", True)]
        priority = failing[0] if failing else "balanced"
        plan = self.client.generate_optimization_plan(optimization_prompt(analyses))
        return AgentResult(self.name, AgentStatus.SUCCESS, {"plan": plan, "analyses": analyses})
