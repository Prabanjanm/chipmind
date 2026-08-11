from pathlib import Path

ROOT = Path("chipmind")


DIRECTORIES = [
    # Backend
    "backend/app/core",
    "backend/app/api/v1",
    "backend/app/schemas",
    "backend/app/services",
    "backend/app/storage",
    "backend/app/agents",
    "backend/app/llm",
    "backend/app/tools",
    "backend/app/workflows",
    "backend/app/parsers",
    "backend/app/visualization",
    "backend/app/utils",
    "backend/tests",

    # Local storage
    "storage/projects",
    "storage/designs/uploads",
    "storage/designs/generated",
    "storage/runs/active",
    "storage/runs/completed",
    "storage/runs/failed",
    "storage/reports/synthesis",
    "storage/reports/timing",
    "storage/reports/power",
    "storage/reports/area",
    "storage/visualizations/rtl",
    "storage/visualizations/netlist",
    "storage/visualizations/floorplan",
    "storage/visualizations/timing",
    "storage/workloads/binaries",
    "storage/workloads/results",
    "storage/workloads/screenshots",
    "storage/memory",

    # RTL
    "rtl/examples/alu",
    "rtl/examples/riscv",
    "rtl/examples/uart",
    "rtl/optimized",

    # Workloads
    "workloads/snake/source",
    "workloads/snake/build",
    "workloads/benchmarks/fibonacci",
    "workloads/benchmarks/matrix",
    "workloads/benchmarks/sort",

    # EDA
    "eda/yosys/scripts",
    "eda/yosys/configs",
    "eda/verilator/configs",
    "eda/verilator/scripts",
    "eda/openroad/scripts",
    "eda/openroad/configs",
    "eda/openroad/platforms",

    # Docker / docs / scripts
    "docker/eda",
    "docs",
    "scripts",
]


FILES = [
    # Root
    "README.md",
    ".gitignore",

    # FastAPI
    "backend/app/__init__.py",
    "backend/app/main.py",

    # Core
    "backend/app/core/__init__.py",
    "backend/app/core/config.py",
    "backend/app/core/logging.py",
    "backend/app/core/constants.py",

    # API
    "backend/app/api/__init__.py",
    "backend/app/api/v1/__init__.py",
    "backend/app/api/v1/router.py",
    "backend/app/api/v1/health.py",
    "backend/app/api/v1/projects.py",
    "backend/app/api/v1/designs.py",
    "backend/app/api/v1/optimization.py",
    "backend/app/api/v1/agents.py",
    "backend/app/api/v1/reports.py",
    "backend/app/api/v1/visualization.py",
    "backend/app/api/v1/workloads.py",

    # Schemas
    "backend/app/schemas/__init__.py",
    "backend/app/schemas/project.py",
    "backend/app/schemas/design.py",
    "backend/app/schemas/optimization.py",
    "backend/app/schemas/agent.py",
    "backend/app/schemas/report.py",
    "backend/app/schemas/visualization.py",
    "backend/app/schemas/workload.py",

    # Services
    "backend/app/services/__init__.py",
    "backend/app/services/project_service.py",
    "backend/app/services/design_service.py",
    "backend/app/services/optimization_service.py",
    "backend/app/services/agent_service.py",
    "backend/app/services/report_service.py",
    "backend/app/services/visualization_service.py",
    "backend/app/services/workload_service.py",

    # Local storage
    "backend/app/storage/__init__.py",
    "backend/app/storage/json_store.py",
    "backend/app/storage/file_store.py",
    "backend/app/storage/run_store.py",

    # Agents
    "backend/app/agents/__init__.py",
    "backend/app/agents/orchestrator.py",
    "backend/app/agents/state.py",
    "backend/app/agents/planner.py",
    "backend/app/agents/rtl_agent.py",
    "backend/app/agents/timing_agent.py",
    "backend/app/agents/power_agent.py",
    "backend/app/agents/optimization_agent.py",
    "backend/app/agents/verification_agent.py",
    "backend/app/agents/workload_agent.py",

    # Gemini
    "backend/app/llm/__init__.py",
    "backend/app/llm/gemini.py",
    "backend/app/llm/prompts.py",
    "backend/app/llm/tool_calling.py",
    "backend/app/llm/response_parser.py",

    # EDA tools
    "backend/app/tools/__init__.py",
    "backend/app/tools/rtl_tools.py",
    "backend/app/tools/verilator.py",
    "backend/app/tools/yosys.py",
    "backend/app/tools/openroad.py",
    "backend/app/tools/synthesis.py",
    "backend/app/tools/timing.py",
    "backend/app/tools/power.py",
    "backend/app/tools/workload.py",

    # Workflows
    "backend/app/workflows/__init__.py",
    "backend/app/workflows/optimization.py",
    "backend/app/workflows/verification.py",
    "backend/app/workflows/workload_validation.py",

    # Parsers
    "backend/app/parsers/__init__.py",
    "backend/app/parsers/rtl_parser.py",
    "backend/app/parsers/synthesis_parser.py",
    "backend/app/parsers/timing_parser.py",
    "backend/app/parsers/power_parser.py",
    "backend/app/parsers/area_parser.py",

    # Visualization
    "backend/app/visualization/__init__.py",
    "backend/app/visualization/rtl_graph.py",
    "backend/app/visualization/netlist_graph.py",
    "backend/app/visualization/floorplan.py",
    "backend/app/visualization/timing_graph.py",
    "backend/app/visualization/ppa_chart.py",
    "backend/app/visualization/workload_chart.py",

    # Utils
    "backend/app/utils/__init__.py",
    "backend/app/utils/subprocess.py",
    "backend/app/utils/files.py",
    "backend/app/utils/metrics.py",
    "backend/app/utils/ids.py",
    "backend/app/utils/validation.py",

    # Tests
    "backend/tests/__init__.py",
    "backend/tests/test_health.py",
    "backend/tests/test_storage.py",
    "backend/tests/test_projects.py",
    "backend/tests/test_designs.py",
    "backend/tests/test_gemini.py",
    "backend/tests/test_agents.py",
    "backend/tests/test_tools.py",
    "backend/tests/test_workflows.py",

    # Environment
    "backend/.env",
    "backend/.env.example",
    "backend/.gitignore",
    "backend/requirements.txt",
    "backend/Dockerfile",
    "backend/README.md",

    # Local JSON databases
    "storage/system/projects.json",
    "storage/system/designs.json",
    "storage/system/runs.json",
    "storage/memory/optimization_memory.json",
    "storage/memory/knowledge.json",

    # Docker
    "docker/docker-compose.yml",
    "docker/eda/Dockerfile",

    # Documentation
    "docs/architecture.md",
    "docs/agent-workflow.md",
    "docs/optimization-flow.md",
    "docs/visualization.md",
    "docs/api.md",

    # Scripts
    "scripts/create_structure.py",
    "scripts/setup.py",
    "scripts/check_eda.py",

    # Workload
    "workloads/snake/README.md",
]


def create():
    print("\nCreating ChipMind project...\n")

    for directory in DIRECTORIES:
        path = ROOT / directory
        path.mkdir(parents=True, exist_ok=True)

    for file in FILES:
        path = ROOT / file
        path.parent.mkdir(parents=True, exist_ok=True)

        if not path.exists():
            path.touch()

    # Keep empty directories in Git
    for directory in DIRECTORIES:
        keep = ROOT / directory / ".gitkeep"

        if not any((ROOT / directory).iterdir()):
            keep.touch()

    print("=" * 60)
    print(" CHIPMIND PROJECT STRUCTURE CREATED")
    print("=" * 60)
    print(f"\nProject location:\n{ROOT.resolve()}")
    print("\nNext:")
    print("  cd chipmind/backend")
    print("  python -m venv .venv")
    print("  .venv\\Scripts\\activate")
    print("  pip install -r requirements.txt")
    print()


if __name__ == "__main__":
    create()