# ChipMind Backend API & Multi-Agent AI System

The ChipMind Backend provides a multi-agent AI orchestration architecture for RTL design analysis, constraint validation, and LLM-driven EDA optimization.

---

## 🏛️ Architecture

### Agentic AI Pipeline Workflow
The orchestration engine uses a dependency-directed graph (`DependencyManager`) to schedule and execute analysis agents:

```
                  ┌──────────────┐
                  │ Orchestrator │
                  └──────┬───────┘
                         │
                  ┌──────▼───────┐
                  │  RTL Agent   │
                  └──────┬───────┘
                         │
                  ┌──────▼───────┐
                  │   Planner    │
                  └──────┬───────┘
         ┌───────────────┼───────────────┐
         │               │               │
  ┌──────▼───────┐ ┌─────▼──────┐ ┌──────▼───────┐
  │ Timing Agent │ │ Area Agent │ │ Power Agent  │
  └──────┬───────┘ └─────┬──────┘ └──────┬───────┘
         └───────────────┼───────────────┘
                         │
                  ┌──────▼───────┐
                  │ Optimization │ (Gemini LLM)
                  └──────┬───────┘
                         │
                  ┌──────▼───────┐
                  │ Verification │
                  └──────────────┘
```

### Agent Roles

- **Orchestrator** (`app/agents/orchestrator/agent.py`): Controls state creation, replanning loops, iteration counts, and graph traversal.
- **RTLAgent** (`app/agents/rtl_agent/agent.py`): Parses RTL module hierarchies and design context.
- **Planner** (`app/agents/planner.py`): Formulates analysis targets and prioritizes optimization objectives based on constraints.
- **TimingAgent**, **AreaAgent**, **PowerAgent** (`app/agents/*_agent`): Evaluate timing slack (ns), cell area, and power consumption (W) against target constraints.
- **OptimizationAgent** (`app/agents/optimization_agent/agent.py`): Utilizes `GeminiClient` to recommend architectural or logic optimization plans.
- **VerificationAgent** (`app/agents/verification_agent/agent.py`): Evaluates metric improvements after optimization against initial constraints.

### Schema & Validation Architecture
All domain models and LLM response structures use Pydantic `BaseModel` schemas (`app/schemas/`):
- `EDAMetrics`: Validates EDA tool outputs (`area`, `timing_ns`, `power_w`, `congestion`).
- `AgentState`: Represents current workflow state, iterations, constraints, and recorded outputs.
- `AgentResult`: Standardized result payload returned by every agent execution.
- `OptimizationDecision`: Validates LLM-generated optimization proposals (`action`, `strategy`, `priority`, `parameters`, `reason`).

---

## ⚙️ Setup

### Prerequisites
- Python 3.10+
- Virtual environment (`venv`)

### Installation

1. Navigate to the `backend` directory:
   ```bash
   cd chipmind/backend
   ```

2. Create and activate a virtual environment:
   ```bash
   # Windows (PowerShell)
   python -m venv .venv
   .\.venv\Scripts\activate

   # Linux/macOS
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. Install required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure Environment Variables:
   Copy `.env.example` to `.env` and set your configuration parameters:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

---

## 🚀 Run Instructions

### Start Dev Server
To start the FastAPI server with auto-reload:
```bash
uvicorn app.main:app --reload
```

Server will start on `http://127.0.0.1:8000`.

### Health Check & API Documentation
- **Root Status**: `GET http://127.0.0.1:8000/`
- **API Health**: `GET http://127.0.0.1:8000/api/v1/health`
- **Swagger Interactive Docs**: `http://127.0.0.1:8000/docs`
- **ReDoc API Docs**: `http://127.0.0.1:8000/redoc`

---

## 🧪 Test Instructions

Run the full test suite using `pytest`:

```bash
# Windows
.\.venv\Scripts\pytest

# Linux/macOS
pytest
```

To run tests with detailed verbosity:
```bash
pytest -v
```

---

## 📊 Example Input / Output

### 1. Workflow Initialization (Input State)
```json
{
  "run_id": "run-e2e-001",
  "design_id": "riscv_core_top",
  "rtl_context": {
    "modules": ["alu", "decoder", "regfile"],
    "critical_path": "decoder -> alu -> regfile"
  },
  "metrics": {
    "area": 8500.0,
    "timing_ns": 8.2,
    "power_w": 3.1,
    "congestion": 0.12
  },
  "constraints": {
    "area": 10000.0,
    "timing_ns": 6.0,
    "power_w": 3.5
  }
}
```

### 2. Optimization Decision (LLM Response validated by Pydantic)
```json
{
  "action": "OPTIMIZE",
  "strategy": "pipeline critical logic",
  "priority": "timing",
  "parameters": {
    "stages": 1,
    "target_module": "alu"
  },
  "reason": "Timing of 8.2ns violates design constraint of 6.0ns"
}
```

### 3. Verification Agent Output (Result)
```json
{
  "agent": "verification",
  "status": "SUCCESS",
  "data": {
    "passed": false,
    "checks": {
      "area": true,
      "timing": false,
      "power": true
    },
    "reason": "failed: timing",
    "before_metrics": {
      "area": 8500.0,
      "timing_ns": 8.2,
      "power_w": 3.1,
      "congestion": 0.12
    },
    "after_metrics": {
      "area": 8500.0,
      "timing_ns": 8.2,
      "power_w": 3.1,
      "congestion": 0.12
    }
  },
  "error": null,
  "attempts": 1
}
```
