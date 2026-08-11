from app.agents.area_agent import AreaAgent
from app.agents.base import AgentResult, AgentStatus, BaseAgent
from app.agents.orchestrator import DependencyManager, Orchestrator
from app.agents.optimization_agent import OptimizationAgent
from app.agents.power_agent import PowerAgent
from app.agents.state import AgentState, EDAMetrics
from app.agents.timing_agent import TimingAgent
from app.agents.verification_agent import VerificationAgent
from app.llm import GeminiClient
import pytest


def state() -> AgentState:
    return AgentState("run-1", "design-1", metrics=EDAMetrics(8500, 8.2, 3.1), constraints={"area": 10000, "timing_ns": 6.0, "power_w": 3.5})


class ValidPlanTransport:
    def generate(self, prompt):
        return '{"action":"OPTIMIZE","strategy":"retime","priority":"timing","parameters":{},"reason":"negative slack"}'


def mocked_optimization_agent() -> OptimizationAgent:
    return OptimizationAgent(client=GeminiClient(transport=ValidPlanTransport()))


def mocked_orchestrator(max_iterations: int = 3) -> Orchestrator:
    return Orchestrator(agents={**Orchestrator().agents, "optimization": mocked_optimization_agent()}, max_iterations=max_iterations)


class RetryAgent(BaseAgent):
    name = "retry"
    def __init__(self): super().__init__(max_retries=1); self.calls = 0
    def run(self, state):
        self.calls += 1
        if self.calls == 1: raise ValueError("temporary")
        return AgentResult(self.name, AgentStatus.SUCCESS)


def test_base_agent_retries_and_state_records_errors():
    agent = RetryAgent(); result = agent.execute(state())
    assert result.status == AgentStatus.SUCCESS and result.attempts == 2
    failed = AgentResult("x", AgentStatus.FAILED, error="broken")
    model = state(); model.record(failed)
    assert model.agent_outputs["x"] == failed and "broken" in model.errors[0]


def test_specialist_agents_evaluate_targets():
    model = state()
    assert TimingAgent().execute(model).data["passed"] is False
    assert AreaAgent().execute(model).data["passed"] is True
    assert PowerAgent().execute(model).data["passed"] is True


def test_gemini_client_uses_mocked_json_transport_without_key():
    class Transport:
        def generate(self, prompt): return '{"strategy":"retime"}'
    assert GeminiClient(transport=Transport()).generate_json("test") == {"strategy": "retime"}


def test_gemini_client_validates_mocked_optimization_plan():
    class Transport:
        def generate(self, prompt):
            return '{"action":"OPTIMIZE","strategy":"retime","priority":"timing","parameters":{"stages":1},"reason":"negative slack"}'
    plan = GeminiClient(transport=Transport()).generate_optimization_plan("test")
    assert plan["action"] == "OPTIMIZE" and plan["parameters"]["stages"] == 1


def test_gemini_client_reports_mocked_api_error_safely():
    class FailingTransport:
        def generate(self, prompt): raise RuntimeError("mock API outage")
    with pytest.raises(RuntimeError, match="Gemini request failed"):
        GeminiClient(transport=FailingTransport()).generate_optimization_plan("test")


def test_dependency_manager_blocks_required_dependents():
    manager = DependencyManager()
    statuses = {"rtl": AgentStatus.SUCCESS, "timing": AgentStatus.FAILED, "area": AgentStatus.SUCCESS, "power": AgentStatus.SUCCESS}
    assert "optimization" in manager.blocked_agents(statuses)


def test_mock_workflow_produces_timing_plan_and_failed_verification():
    orchestrator = mocked_orchestrator()
    model = orchestrator.run_mock_workflow()
    assert model.agent_outputs["optimization"].data["plan"]["priority"] == "timing"
    assert model.agent_outputs["verification"].data["passed"] is False


def test_optimization_and_verification_return_structured_results():
    model = state()
    for agent in (TimingAgent(), AreaAgent(), PowerAgent()):
        model.record(agent.execute(model))
    plan = mocked_optimization_agent().execute(model)
    assert plan.data["plan"]["action"] == "OPTIMIZE"
    verification = VerificationAgent().execute(model)
    assert verification.data["checks"]["timing"] is False


def test_optional_agent_failure_does_not_stop_workflow():
    class BrokenWorkload(BaseAgent):
        name = "workload"; optional = True
        def run(self, state): raise RuntimeError("unavailable")
    orchestrator = mocked_orchestrator()
    orchestrator.agents["workload"] = BrokenWorkload()
    model = orchestrator.plan(state())
    assert model.agent_outputs["workload"].status == AgentStatus.FAILED
    assert model.agent_outputs["optimization"].status == AgentStatus.SUCCESS


def test_replanning_reanalyses_after_failed_verification():
    orchestrator = mocked_orchestrator(max_iterations=2); model = orchestrator.plan(state())
    result = orchestrator.submit_eda_metrics(model, EDAMetrics(8500, 8.2, 3.1))
    assert result.data["passed"] is False
    orchestrator.replan_if_needed(model)
    assert model.agent_outputs["optimization"].status == AgentStatus.SUCCESS


def test_planner_agent_execution_and_orchestrator_pipeline():
    from app.agents.planner import Planner, PlannerAgent
    orchestrator = mocked_orchestrator()
    model = state()
    orchestrator.plan(model)
    assert "planner" in model.agent_outputs
    assert model.agent_outputs["planner"].status == AgentStatus.SUCCESS
    assert model.agent_outputs["planner"].data["status"] == "planned"
    assert "analysis_targets" in model.agent_outputs["planner"].data


def test_pydantic_models_validation():
    from pydantic import BaseModel, ValidationError
    from app.schemas.optimization import OptimizationDecision

    # EDA Metrics Pydantic check
    m = EDAMetrics(area=5000.0, timing_ns=5.0)
    assert isinstance(m, BaseModel)
    assert m.area == 5000.0

    # AgentState Pydantic check
    s = state()
    assert isinstance(s, BaseModel)

    # OptimizationDecision Pydantic check
    valid_dec = OptimizationDecision(
        action="OPTIMIZE",
        strategy="retime",
        priority="timing",
        parameters={"stages": 2},
        reason="slack optimization",
    )
    assert valid_dec.action == "OPTIMIZE"

    with pytest.raises(ValidationError):
        OptimizationDecision(
            action="OPTIMIZE",
            strategy="",  # invalid empty string
            priority="timing",
            reason="slack",
        )

