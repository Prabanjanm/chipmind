from app.agents.base import AgentResult, AgentStatus, BaseAgent
from app.agents.optimization_agent import OptimizationAgent
from app.agents.orchestrator import Orchestrator
from app.agents.power_agent import PowerAgent
from app.agents.state import EDAMetrics
from app.agents.verification_agent import VerificationAgent
from app.llm import GeminiClient


METRICS = EDAMetrics(area=8500, timing_ns=8.2, power_w=3.1)
CONSTRAINTS = {"area": 10000, "timing_ns": 6.0, "power_w": 3.5}


class MockTransport:
    def __init__(self) -> None:
        self.prompts: list[str] = []

    def generate(self, prompt: str) -> str:
        self.prompts.append(prompt)
        return '{"action":"OPTIMIZE","strategy":"pipeline critical logic","priority":"timing","parameters":{"stages":1},"reason":"timing exceeds target"}'


class RecordingVerificationAgent(VerificationAgent):
    def __init__(self) -> None:
        super().__init__()
        self.received_plan = None

    def run(self, state: object) -> AgentResult:
        self.received_plan = state.agent_outputs["optimization"].data["plan"]
        return super().run(state)


def mock_orchestrator(max_iterations: int = 3) -> tuple[Orchestrator, MockTransport, RecordingVerificationAgent]:
    transport = MockTransport()
    verifier = RecordingVerificationAgent()
    agents = Orchestrator().agents
    agents["optimization"] = OptimizationAgent(client=GeminiClient(transport=transport))
    agents["verification"] = verifier
    return Orchestrator(agents=agents, max_iterations=max_iterations), transport, verifier


def test_complete_mock_e2e_workflow():
    orchestrator, transport, verifier = mock_orchestrator()
    state = orchestrator.create_state("e2e-run", "e2e-design", METRICS, CONSTRAINTS, {"modules": ["top"]})

    orchestrator.plan(state)
    verification = orchestrator.submit_eda_metrics(state, METRICS)

    assert state.agent_outputs["rtl"].status is AgentStatus.SUCCESS
    assert state.agent_outputs["timing"].data["passed"] is False
    assert state.agent_outputs["area"].data["passed"] is True
    assert state.agent_outputs["power"].data["passed"] is True
    assert set(state.agent_outputs["optimization"].data["analyses"]) == {"timing", "area", "power"}
    assert state.agent_outputs["optimization"].data["plan"]["priority"] == "timing"
    assert transport.prompts and verifier.received_plan == state.agent_outputs["optimization"].data["plan"]
    assert verification.data["passed"] is False


def test_power_failure_blocks_required_optimization_dependency():
    class FailingPowerAgent(PowerAgent):
        def run(self, state: object) -> AgentResult:
            raise RuntimeError("power report unavailable")

    orchestrator = Orchestrator(agents={**Orchestrator().agents, "power": FailingPowerAgent()})
    state = orchestrator.create_state("power-failure", "design", METRICS, CONSTRAINTS)
    orchestrator.plan(state)

    assert state.agent_outputs["power"].status is AgentStatus.FAILED
    assert state.agent_outputs["optimization"].status is AgentStatus.BLOCKED


def test_required_rtl_failure_blocks_dependents():
    class FailingRTLAgent(BaseAgent):
        name = "rtl"
        def run(self, state: object) -> AgentResult:
            raise RuntimeError("RTL parsing failed")

    orchestrator = Orchestrator(agents={**Orchestrator().agents, "rtl": FailingRTLAgent()})
    state = orchestrator.create_state("rtl-failure", "design", METRICS, CONSTRAINTS)
    orchestrator.plan(state)

    assert state.agent_outputs["rtl"].status is AgentStatus.FAILED
    assert state.agent_outputs["timing"].status is AgentStatus.BLOCKED
    assert state.agent_outputs["area"].status is AgentStatus.BLOCKED
    assert state.agent_outputs["power"].status is AgentStatus.BLOCKED
    assert state.agent_outputs["optimization"].status is AgentStatus.BLOCKED


def test_verification_failure_replans_and_iteration_limit_stops_workflow():
    orchestrator, transport, _ = mock_orchestrator(max_iterations=2)
    state = orchestrator.create_state("replan", "design", METRICS, CONSTRAINTS)
    orchestrator.plan(state)
    first = orchestrator.submit_eda_metrics(state, METRICS)
    assert first.data["passed"] is False

    orchestrator.replan_if_needed(state)
    assert len(transport.prompts) == 2

    assert orchestrator.submit_eda_metrics(state, METRICS).data["passed"] is False
    limited = orchestrator.submit_eda_metrics(state, METRICS)
    assert limited.status is AgentStatus.FAILED
    assert limited.error == "maximum optimization iterations reached"
