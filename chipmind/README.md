<div align="center">

# 🧠 ChipMind

### AI-Powered Autonomous RTL Optimization & Chip Design Platform

<p>
  <b>AI + EDA + Formal Verification + PPA Optimization + Physical Design Visualization</b>
</p>

<p>
  <img src="https://img.shields.io/badge/AI-Gemini-blueviolet?style=for-the-badge">
  <img src="https://img.shields.io/badge/RTL-Verilog%20%7C%20SystemVerilog-orange?style=for-the-badge">
  <img src="https://img.shields.io/badge/EDA-Yosys%20%7C%20ABC%20%7C%20Verilator-blue?style=for-the-badge">
  <img src="https://img.shields.io/badge/Formal-EQY-green?style=for-the-badge">
  <img src="https://img.shields.io/badge/Physical-OpenROAD-red?style=for-the-badge">
  <img src="https://img.shields.io/badge/Frontend-React%20%7C%20Three.js-61DAFB?style=for-the-badge">
</p>

<p>
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-usage">Usage</a> •
  <a href="#-roadmap">Roadmap</a>
</p>

</div>

---

# 📖 Table of Contents

- [Overview](#-overview)
- [Problem](#-problem)
- [Solution](#-solution)
- [Key Idea](#-key-idea)
- [Features](#-features)
- [Complete Workflow](#-complete-workflow)
- [Architecture](#-architecture)
- [AI Agent](#-ai-agent)
- [EDA Tools](#-eda-tools)
- [PPA Analysis](#-ppa-analysis)
- [Formal Equivalence](#-formal-equivalence)
- [Physical Design](#-physical-design)
- [3D Chip Visualization](#-3d-chip-visualization)
- [Frontend](#-frontend)
- [Backend](#-backend)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Requirements](#-requirements)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running the Project](#-running-the-project)
- [Using ChipMind](#-using-chipmind)
- [API](#-api)
- [Example RTL](#-example-rtl)
- [Optimization Workflow](#-optimization-workflow)
- [Project Status](#-project-status)
- [Current Limitations](#-current-limitations)
- [Future Roadmap](#-future-roadmap)
- [Innovation](#-innovation)
- [Contributing](#-contributing)
- [License](#-license)

---

# 🧠 Overview

**ChipMind** is an AI-powered semiconductor design automation platform that helps optimize RTL designs using a combination of:

- Artificial Intelligence
- RTL analysis
- Hardware synthesis
- Technology mapping
- Area analysis
- Timing analysis
- Power analysis
- Formal equivalence verification
- Physical design
- Interactive hardware visualization

The platform is designed to automate the repetitive part of the RTL optimization process.

Instead of manually performing:

```text
Write RTL
   ↓
Synthesize
   ↓
Check Area
   ↓
Check Timing
   ↓
Check Power
   ↓
Modify RTL
   ↓
Verify Again
   ↓
Repeat
```

ChipMind creates an automated optimization loop:

```text
RTL
 ↓
Analyze
 ↓
Find Bottleneck
 ↓
AI Generates Candidate
 ↓
Formal Verification
 ↓
Synthesis
 ↓
PPA Analysis
 ↓
Accept / Reject
```

---

# 🎯 Problem

Designing and optimizing semiconductor hardware is difficult because a small RTL change can affect several hardware metrics simultaneously.

For example:

```text
        RTL Modification
              │
      ┌───────┼───────┐
      ▼       ▼       ▼
    Area    Timing   Power
      │       │       │
      └───────┼───────┘
              ▼
             PPA
```

Improving one metric can negatively affect another.

For example:

```text
Lower Area
    ↓
Possible Timing Increase

Lower Power
    ↓
Possible Area Increase

Better Timing
    ↓
Possible Power Increase
```

Therefore, RTL optimization is usually an iterative process requiring experienced hardware engineers.

---

# 💡 Solution

ChipMind introduces an AI-assisted closed-loop optimization workflow.

The AI does not simply generate Verilog.

Instead:

```text
                 ┌───────────────┐
                 │   RTL Design  │
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │  EDA Analysis │
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │ PPA Evaluation│
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │  Bottleneck   │
                 │  Detection    │
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │  AI Agent     │
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │ Candidate RTL │
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │ EQY Formal    │
                 │ Equivalence   │
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │ Re-Synthesis  │
                 └───────┬───────┘
                         ↓
                 ┌───────────────┐
                 │ PPA Comparison│
                 └───────┬───────┘
                         ↓
                   ACCEPT / REJECT
```

---

# 🧩 Key Idea

ChipMind follows a simple engineering principle:

> ## **AI proposes. EDA tools measure. Formal verification verifies. ChipMind decides.**

Gemini generates a candidate.

EDA tools determine what the candidate actually produces in hardware.

EQY checks whether the candidate preserves functionality.

ChipMind compares the results and decides whether the candidate should be accepted.

---

# ✨ Features

## 1. 📤 RTL Upload

Upload hardware designs directly into ChipMind.

Supported formats:

```text
.v
.sv
.vh
.svh
.vhd
.vhdl
```

The user can select the design's top module.

Example:

```verilog
module calculator (...);
```

Top module:

```text
calculator
```

---

## 2. 🔍 RTL Validation

ChipMind uses **Verilator** to validate RTL before continuing.

```text
RTL
 ↓
Verilator
 ↓
PASS / FAIL
```

This catches issues such as:

- Syntax errors
- Compilation errors
- Missing modules
- Invalid top module
- RTL structure problems

---

## 3. ⚙️ RTL Synthesis

ChipMind uses **Yosys** to synthesize RTL.

```text
RTL
 ↓
Yosys
 ↓
Gate-Level Representation
```

Synthesis provides:

- Cell count
- Cell types
- Netlist structure
- Module information
- Logic information

---

## 4. 🔧 Technology Mapping

After synthesis, ChipMind uses **ABC** for logic optimization and technology mapping.

Current technology:

```text
Nangate45
```

The Nangate45 Liberty library provides standard-cell information required for PPA calculations.

---

## 5. 📐 Area Analysis

ChipMind calculates the mapped standard-cell area.

Conceptually:

```text
Total Area
=
Σ(Cell Count × Cell Area)
```

Example:

```text
Area = 112.518 µm²
```

---

## 6. ⏱️ Timing Analysis

ChipMind calculates a Liberty-based timing estimate.

The system analyzes the synthesized logic graph and identifies the longest path.

```text
Input
  ↓
Cell
  ↓
Cell
  ↓
Cell
  ↓
Output
```

Example:

```text
Worst Delay = 2.457 ns
Logic Depth = 10
```

The longest path becomes the critical path.

---

## 7. ⚡ Power Analysis

ChipMind estimates power using Liberty cell information.

```text
Leakage Power
      +
Dynamic Power
      =
Total Power
```

Dynamic power currently uses configurable assumptions such as:

```text
Switching Activity = 0.1
Clock Frequency    = 100 MHz
```

---

## 8. 📊 PPA Analysis

ChipMind combines:

```text
Area
Timing
Power
```

into a PPA analysis.

Example targets:

```text
Target Area  = 200 µm²
Target Delay = 5 ns
Target Power = 10 mW
```

---

## 9. 🎯 Bottleneck Detection

ChipMind determines which metric is currently the most constrained.

Example:

```text
Area    = 56.3%
Timing  = 49.1%
Power   = 25.8%
```

Result:

```text
Current Bottleneck = AREA
```

The bottleneck is then provided to the AI optimization workflow.

---

# 🤖 AI RTL Optimization

ChipMind contains a specialized:

## RTL Optimization Agent

The agent is responsible for generating candidate RTL implementations.

Its input includes:

```text
Original RTL
PPA Results
Current Bottleneck
Design Constraints
```

The agent then uses Gemini:

```text
Baseline RTL
     ↓
PPA Analysis
     ↓
Bottleneck
     ↓
RTL Optimization Agent
     ↓
Gemini
     ↓
Candidate RTL
```

---

# 🧠 Gemini

Gemini is used as the Large Language Model.

It is responsible for:

- Understanding RTL
- Understanding the optimization objective
- Identifying possible RTL transformations
- Generating candidate RTL

Gemini is **not** trusted to determine whether the candidate is correct.

The candidate is passed through the verification and EDA pipeline.

---

# 🔄 Orchestration

ChipMind uses a custom Python orchestration layer.

The orchestration layer coordinates:

```text
Verilator
Yosys
ABC
Gemini
EQY
Area
Timing
Power
PPA
Optimization History
Physical Design
```

The current project uses custom Python orchestration rather than a third-party framework such as:

```text
LangGraph
CrewAI
AutoGen
```

---

# 🛡️ Formal Equivalence with EQY

One of the most important parts of ChipMind is **formal equivalence verification**.

AI-generated RTL must not change the original functionality.

The baseline and candidate RTL are compared using EQY.

```text
              Baseline RTL
                   │
                   │
                   ▼
              ┌─────────┐
              │   EQY   │
              └────┬────┘
                   │
             Candidate RTL
                   │
          ┌────────┴────────┐
          ▼                 ▼
        PASS               FAIL
          │                 │
          ▼                 ▼
      Continue             Reject
```

---

# 🔬 Why EQY?

Suppose the original RTL implements:

```verilog
assign y = a + b;
```

If AI generates:

```verilog
assign y = a - b;
```

the candidate might produce different hardware characteristics, but it is functionally incorrect.

EQY prevents such a candidate from being accepted.

Therefore:

```text
PPA Improvement
      ≠
Correct Optimization
```

The candidate must satisfy:

```text
Functional Equivalence
        +
PPA Improvement
```

---

# 🏆 Optimization Decision

After EQY passes:

```text
Candidate RTL
     ↓
Yosys
     ↓
ABC
     ↓
Nangate45
     ↓
Area / Timing / Power
     ↓
PPA Comparison
     ↓
Accept / Reject
```

Example:

```text
Baseline Area  = 103.208 µm²
Optimized Area = 99.750 µm²

Improvement = 3.35%
```

The candidate can only be accepted if it satisfies the configured optimization constraints.

---

# ⚡ Parallel PPA Analysis

Area, timing, and power are deterministic computations.

After synthesis and mapping, these analyses can be executed independently:

```text
                    Synthesis
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
        AREA         TIMING        POWER
          │            │            │
          └────────────┼────────────┘
                       ▼
                      PPA
```

This is an orchestration/concurrency problem rather than requiring three AI agents.

---

# 🏭 Physical Design

ChipMind includes a physical-design pipeline based on OpenROAD.

The intended flow is:

```text
RTL
 ↓
Yosys
 ↓
ABC
 ↓
Nangate45
 ↓
OpenROAD
 ↓
Floorplan
 ↓
Placement
 ↓
Routing
 ↓
DEF
 ↓
DEF Parser
 ↓
Structured JSON
 ↓
Three.js
 ↓
3D Chip
```

---

# 🏗️ OpenROAD

OpenROAD is used for physical design operations such as:

- Floorplanning
- Placement
- Routing
- DEF generation

OpenROAD runs locally and does not require a cloud API.

The physical flow requires:

```text
OpenROAD
Nangate45 Liberty
Nangate45 LEF
Technology LEF
Mapped Netlist
```

The Liberty file alone is not sufficient for physical placement and routing.

---

# 📄 DEF Parser

After OpenROAD generates a DEF file, ChipMind parses the physical information.

The parser extracts information such as:

- Die dimensions
- Core dimensions
- Cell instances
- Cell types
- X/Y coordinates
- Orientation
- Nets
- Connections
- Routing geometry

The result is converted into structured JSON.

Example:

```json
{
  "die": {
    "width": 1000,
    "height": 1000
  },
  "cells": [
    {
      "name": "U1",
      "type": "NAND2_X1",
      "x": 120,
      "y": 240,
      "orientation": "N"
    }
  ]
}
```

---

# 🧊 3D Chip Visualization

ChipMind uses:

```text
Three.js
React Three Fiber
Drei
```

to visualize the physical chip.

The flow is:

```text
OpenROAD
   ↓
DEF
   ↓
DEF Parser
   ↓
Physical Layout JSON
   ↓
Three.js
   ↓
3D Chip View
```

The 3D viewer supports:

- 🔍 Zoom
- 🖱️ Pan
- 🔄 Rotation
- 🎯 Fit to chip
- 🧩 Cell selection
- 📋 Cell inspection
- 🎨 Cell highlighting
- ⚡ Large-design instanced rendering

---

# 📊 2D Chip View

ChipMind uses **Cytoscape.js** for graph visualization.

The view can display synthesis-level logical composition.

Example:

```text
Chip
│
├── Combinational Logic
│   ├── NAND
│   ├── NOR
│   ├── XOR
│   └── AND
│
└── Other Cells
```

This represents logical/synthesis-level information and should not be confused with physical placement.

---

# 🔗 Netlist View

The Netlist View displays logical connectivity.

Example:

```text
Input
  │
  ▼
Cell A
  │
  ▼
Cell B
  │
  ▼
Cell C
  │
  ▼
Output
```

The current implementation uses available synthesized/critical-path connectivity.

---

# 📈 Critical Path View

ChipMind identifies the critical path from the synthesized logic.

Example:

```text
Input
  ↓
AND
  ↓
MUX
  ↓
XOR
  ↓
Output
```

The system provides information such as:

```text
Worst Delay
Logic Depth
Critical Path
```

---

# 🖥️ Frontend

The frontend is built using:

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TypeScript | Type-safe development |
| Vite | Development/build |
| Tailwind CSS v4 | Styling |
| React Router | Routing |
| Axios | API communication |
| Cytoscape.js | Graph visualization |
| Three.js | 3D visualization |
| React Three Fiber | React + Three.js |
| Drei | Three.js utilities |

---

# 🐍 Backend

The backend is built using:

| Technology | Purpose |
|---|---|
| Python | Backend language |
| FastAPI | REST API |
| Uvicorn | ASGI server |

Backend responsibilities include:

- Project management
- Design management
- RTL validation
- Synthesis
- PPA analysis
- AI optimization
- Formal equivalence
- Optimization history
- Physical design
- DEF parsing

---

# 🧰 EDA Tools

| Tool | Purpose |
|---|---|
| **Verilator** | RTL validation |
| **Yosys** | RTL synthesis |
| **ABC** | Logic optimization and technology mapping |
| **EQY** | Formal equivalence checking |
| **OpenROAD** | Physical design |
| **Nangate45** | Standard-cell technology library |

---

# 🧠 AI Stack

```text
Google Gemini
      ↓
RTL Optimization Agent
      ↓
Candidate RTL
```

---

# 📂 Project Structure

```text
chipmind/
│
├── backend/
│   │
│   ├── app/
│   │   │
│   │   ├── agents/
│   │   │   └── rtl_agent.py
│   │   │
│   │   ├── api/
│   │   │   └── v1/
│   │   │
│   │   ├── llm/
│   │   │   ├── gemini.py
│   │   │   ├── prompts.py
│   │   │   └── response_parser.py
│   │   │
│   │   ├── parsers/
│   │   │   ├── liberty_parser.py
│   │   │   ├── timing_parser.py
│   │   │   ├── power_parser.py
│   │   │   ├── eqy_parser.py
│   │   │   ├── def_parser.py
│   │   │   └── lef_parser.py
│   │   │
│   │   ├── services/
│   │   │   ├── analysis_service.py
│   │   │   ├── optimization_service.py
│   │   │   ├── ppa_service.py
│   │   │   └── physical_design_service.py
│   │   │
│   │   ├── tools/
│   │   │   ├── verilator.py
│   │   │   ├── yosys.py
│   │   │   ├── timing.py
│   │   │   ├── power.py
│   │   │   ├── eqy.py
│   │   │   └── openroad.py
│   │   │
│   │   └── schemas/
│   │
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   │
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── docs/
│   ├── images/
│   └── demos/
│
└── README.md
```

---

# 💻 Requirements

Before running ChipMind, install the following.

## Required Software

### Python

Recommended:

```text
Python 3.13
```

Check:

```bash
py --version
```

---

### Node.js

Recommended:

```text
Node.js 22.x
```

Check:

```bash
node --version
npm --version
```

---

### Git

Check:

```bash
git --version
```

---

### EDA Tools

ChipMind requires the following tools for the RTL/PPA pipeline:

```text
Verilator
Yosys
ABC
EQY
```

These can be provided through an OSS CAD environment depending on your setup.

---

### OpenROAD

For physical design:

```text
OpenROAD
```

is required.

On Windows, OpenROAD can be run through Docker or another supported environment.

---

# 📥 Installing Requirements

## Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/chipmind.git
cd chipmind
```

---

# 🐍 Backend Dependencies

Move into the backend:

```bash
cd backend
```

Install Python dependencies:

```bash
py -m pip install -r requirements.txt
```

Verify:

```bash
py -m pip list
```

---

# 🌐 Frontend Dependencies

Move into frontend:

```bash
cd ../frontend
```

Install npm dependencies:

```bash
npm install
```

If PowerShell shows:

```text
npm.ps1 cannot be loaded because running scripts is disabled
```

use:

```powershell
npm.cmd install
```

and:

```powershell
npm.cmd run dev
```

Alternatively, run the commands from Windows Command Prompt.

---

# 🔐 Environment Variables

Create:

```text
backend/.env
```

Example:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-flash-latest

DEFAULT_SWITCHING_ACTIVITY=0.1
DEFAULT_CLOCK_FREQUENCY_MHZ=100

TARGET_AREA_UM2=200
TARGET_DELAY_NS=5.0
TARGET_POWER_MW=10

OSS_CAD_SUITE=C:\path\to\oss-cad-suite
```

### Important

Never commit your real API key.

Add this to `.gitignore`:

```gitignore
.env
__pycache__/
*.pyc
node_modules/
dist/
.venv/
```

---

# 🚀 How to Run

ChipMind requires two development servers:

```text
Frontend
   ↓
http://localhost:5173

Backend
   ↓
http://127.0.0.1:8001
```

---

## Step 1 — Start Backend

Open Terminal 1:

```bash
cd backend
py -m uvicorn app.main:app --reload --port 8001
```

Expected:

```text
Uvicorn running on:
http://127.0.0.1:8001
```

---

## Step 2 — Start Frontend

Open Terminal 2:

```bash
cd frontend
npm run dev
```

If PowerShell blocks npm:

```powershell
npm.cmd run dev
```

Expected:

```text
VITE ready

Local:
http://localhost:5173
```

---

# 🌐 Open ChipMind

Open:

```text
http://localhost:5173
```

Backend API documentation:

```text
http://127.0.0.1:8001/docs
```

---

# 🧪 How to Use ChipMind

## Step 1 — Create a Project

Open:

```text
Projects
```

Create a new project.

---

## Step 2 — Upload RTL

Open:

```text
RTL Upload
```

Upload:

```text
alu.v
```

or:

```text
calculator.v
```

---

## Step 3 — Select Top Module

If your RTL contains:

```verilog
module alu (...);
```

use:

```text
alu
```

If it contains:

```verilog
module calculator (...);
```

use:

```text
calculator
```

---

## Step 4 — Analyze Design

Click:

```text
Analyze Design
```

ChipMind executes:

```text
Verilator
   ↓
Yosys
   ↓
ABC
   ↓
Area
Timing
Power
   ↓
PPA
```

---

# 📊 Example Analysis

A design may produce:

```text
Area
112.518 µm²

Timing
2.457 ns

Power
2.584 mW
```

The system then calculates:

```text
Area Utilization
56.3%

Timing Utilization
49.1%

Power Utilization
25.8%
```

and identifies:

```text
Current Bottleneck
AREA
```

---

# 🤖 Step 5 — Run AI Optimization

Open:

```text
AI Optimization
```

Click:

```text
Optimize Design
```

The system performs:

```text
PPA
 ↓
Bottleneck
 ↓
RTL Optimization Agent
 ↓
Gemini
 ↓
Candidate RTL
```

---

# 🛡️ Step 6 — Formal Verification

The candidate is passed to EQY.

If:

```text
EQY PASS
```

the candidate proceeds.

If:

```text
EQY FAIL
```

the candidate is rejected.

---

# 📈 Step 7 — Compare PPA

The candidate is synthesized and analyzed again.

ChipMind compares:

```text
Baseline
    VS
Optimized
```

for:

```text
Area
Timing
Power
```

---

# 🏆 Step 8 — Accept or Reject

The optimization is accepted only if:

```text
EQY PASS
+
PPA Improvement
+
Constraints Satisfied
```

Otherwise:

```text
REJECT
```

---

# 🧊 Step 9 — Physical Design

When OpenROAD and the required technology files are available:

```text
3D Chip View
      ↓
Run Physical Design
      ↓
Yosys / ABC
      ↓
OpenROAD
      ↓
DEF
      ↓
DEF Parser
      ↓
Physical JSON
      ↓
Three.js
      ↓
3D Chip
```

---

# 🔌 API Endpoints

Important endpoints include:

```text
POST /api/v1/analysis/designs/{design_id}

POST /api/v1/optimization/designs/{design_id}

GET /api/v1/optimization/history

POST /api/v1/physical/designs/{design_id}

GET /api/v1/physical/designs/{design_id}/layout
```

Swagger:

```text
http://127.0.0.1:8001/docs
```

---

# 📸 Screenshots

Create the following folder:

```text
docs/images/
```

Add your screenshots:

```text
docs/images/dashboard.png
docs/images/rtl-upload.png
docs/images/analysis.png
docs/images/optimization.png
docs/images/equivalence.png
docs/images/chip-view.png
docs/images/netlist.png
docs/images/critical-path.png
docs/images/chip-3d.png
docs/images/history.png
```

Then add them to the README.

---

## 🖥️ Dashboard

<p align="center">
  <img src="docs/images/dashboard.png" width="900">
</p>

---

## 📤 RTL Upload

<p align="center">
  <img src="docs/images/rtl-upload.png" width="900">
</p>

---

## 📊 PPA Analysis

<p align="center">
  <img src="docs/images/analysis.png" width="900">
</p>

---

## 🤖 AI Optimization

<p align="center">
  <img src="docs/images/optimization.png" width="900">
</p>

---

## 🛡️ Formal Equivalence

<p align="center">
  <img src="docs/images/equivalence.png" width="900">
</p>

---

## 🧊 3D Chip Visualization

<p align="center">
  <img src="docs/images/chip-3d.png" width="900">
</p>

---

# 🎥 Demo GIF

For a professional GitHub README, record a short demo showing:

```text
Upload RTL
    ↓
Analyze
    ↓
PPA
    ↓
AI Optimization
    ↓
EQY
    ↓
PPA Comparison
    ↓
3D Chip
```

Save it as:

```text
docs/demos/chipmind-demo.gif
```

Then add:

<p align="center">
  <img src="docs/demos/chipmind-demo.gif" width="900">
</p>

---

# 📊 Project Status

| Component | Status |
|---|---|
| Project Management | ✅ |
| RTL Upload | ✅ |
| RTL Validation | ✅ |
| Verilator | ✅ |
| Yosys Synthesis | ✅ |
| ABC Mapping | ✅ |
| Nangate45 Area | ✅ |
| Timing Analysis | ✅ |
| Power Analysis | ✅ |
| PPA Analysis | ✅ |
| Bottleneck Detection | ✅ |
| Gemini Integration | ✅ |
| RTL Optimization Agent | ✅ |
| EQY Formal Equivalence | ✅ |
| Optimization History | ✅ |
| Cytoscape Chip View | ✅ |
| Netlist View | ✅ |
| Critical Path | ✅ |
| Three.js 3D Framework | ✅ |
| OpenROAD Integration | 🟡 |
| Real DEF Generation | 🟡 |
| Real Physical 3D Layout | 🟡 |

### Legend

```text
✅ Working
🟡 Implemented but requires external physical-design dependencies
```

---

# ⚠️ Current Limitations

## Timing

The current timing implementation is a Liberty-based estimate.

It is not equivalent to full sign-off STA.

---

## Power

Dynamic power is currently estimated using:

```text
Switching Activity
+
Clock Frequency
```

Real VCD-based switching activity is not yet used.

---

## Physical Design

The physical pipeline requires:

```text
OpenROAD
Nangate45 LEF
Technology LEF
```

The existing Liberty file alone is insufficient for placement and routing.

---

## AI Optimization

The current system performs a controlled optimization cycle:

```text
Generate
 ↓
Verify
 ↓
Measure
 ↓
Decide
```

Unlimited autonomous optimization iterations are part of future development.

---

# 🚧 Future Roadmap

## 🤖 AI

- [ ] Multi-iteration autonomous optimization
- [ ] Area optimization agent
- [ ] Timing optimization agent
- [ ] Power optimization agent
- [ ] Multi-agent optimization
- [ ] Reinforcement-learning optimization
- [ ] Pareto optimization
- [ ] Automated design-space exploration

---

## ⚙️ EDA

- [ ] Full static timing analysis
- [ ] VCD-based power analysis
- [ ] Placement-aware RTL optimization
- [ ] Routing-aware optimization
- [ ] Congestion-aware optimization
- [ ] Physical-aware RTL optimization
- [ ] Automated floorplanning

---

## 🧊 Visualization

- [ ] Real DEF visualization
- [ ] GDS visualization
- [ ] 3D routing visualization
- [ ] Critical-path highlighting
- [ ] AI-modified cell highlighting
- [ ] Cell-level PPA visualization
- [ ] Interactive net tracing
- [ ] Real-time physical optimization visualization

---

# 🌟 Innovation

ChipMind is different from a normal AI code-generation system.

A normal AI hardware tool may work like:

```text
Prompt
  ↓
LLM
  ↓
Verilog
```

ChipMind works like:

```text
RTL
 ↓
EDA Analysis
 ↓
PPA
 ↓
Bottleneck Detection
 ↓
AI Reasoning
 ↓
Candidate RTL
 ↓
Formal Verification
 ↓
Synthesis
 ↓
PPA Re-analysis
 ↓
Accept / Reject
```

This creates a measurable closed-loop optimization system.

---

# 🔬 Engineering Philosophy

ChipMind separates AI reasoning from deterministic hardware evaluation.

```text
                 ┌─────────────┐
                 │   Gemini    │
                 │   AI/LLM    │
                 └──────┬──────┘
                        │
                  Generate RTL
                        │
                        ▼
                 ┌─────────────┐
                 │     EQY     │
                 │ Verification│
                 └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │ Yosys + ABC │
                 │  Synthesis  │
                 └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │    PPA      │
                 │   Measure   │
                 └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │  ChipMind   │
                 │   Decide    │
                 └─────────────┘
```

---

# 🎯 Target Users

ChipMind can be useful for:

- ASIC Design Engineers
- RTL Designers
- Semiconductor Companies
- EDA Researchers
- VLSI Students
- Hardware Startups
- Chip Design Automation Teams
- AI-for-EDA Researchers
- Semiconductor Education Platforms

---

# 💼 Potential Applications

ChipMind can be applied to:

- RTL area optimization
- Timing optimization
- Power optimization
- RTL refactoring
- Design-space exploration
- AI-assisted ASIC design
- Hardware research
- VLSI education
- Automated PPA exploration
- Physical-design visualization

---

# 🧪 Example RTL

The following simple ALU can be used to test ChipMind:

```verilog
module alu (
    input  [7:0] a,
    input  [7:0] b,
    input  [1:0] op,
    output reg [7:0] y,
    output reg       carry
);

always @(*) begin
    y = 8'b0;
    carry = 1'b0;

    case (op)
        2'b00: {carry, y} = a + b;
        2'b01: {carry, y} = a - b;
        2'b10: y = a & b;
        2'b11: y = a ^ b;
    endcase
end

endmodule
```

Top module:

```text
alu
```

---

# 📈 Example Optimization Result

Example baseline:

```text
Area  = 103.208 µm²
Delay = 2.463 ns
Power = 2.420 mW
```

Example candidate:

```text
Area  = 99.750 µm²
Delay = 2.718 ns
Power = 2.223 mW
```

Area improvement:

```text
3.35%
```

The candidate is evaluated using formal equivalence and PPA constraints before acceptance.

---

# 🧭 Complete End-to-End Architecture

```text
                              ┌─────────────┐
                              │     RTL     │
                              └──────┬──────┘
                                     │
                                     ▼
                              ┌─────────────┐
                              │  Verilator  │
                              └──────┬──────┘
                                     │
                                     ▼
                              ┌─────────────┐
                              │ Yosys + ABC │
                              └──────┬──────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                │
                    ▼                ▼                ▼
                  AREA             TIMING           POWER
                    │                │                │
                    └────────────────┼────────────────┘
                                     │
                                     ▼
                                    PPA
                                     │
                                     ▼
                           Bottleneck Detection
                                     │
                                     ▼
                           RTL Optimization Agent
                                     │
                                     ▼
                                  Gemini
                                     │
                                     ▼
                              Candidate RTL
                                     │
                                     ▼
                                    EQY
                              ┌──────┴──────┐
                              │             │
                            FAIL          PASS
                              │             │
                           REJECT            ▼
                                        Yosys + ABC
                                             │
                                             ▼
                                            PPA
                                             │
                                      ┌──────┴──────┐
                                      ▼             ▼
                                   ACCEPT        REJECT
                                      │
                                      ▼
                                  OpenROAD
                                      │
                         ┌────────────┼────────────┐
                         ▼            ▼            ▼
                     Floorplan    Placement     Routing
                         │            │            │
                         └────────────┼────────────┘
                                      │
                                      ▼
                                     DEF
                                      │
                                      ▼
                                 DEF Parser
                                      │
                                      ▼
                               Physical JSON
                                      │
                                      ▼
                                   Three.js
                                      │
                                      ▼
                              Interactive 3D Chip
```

---

# 📜 License

Add your preferred open-source license here.

For example:

```text
MIT License
```

---

# 👨‍💻 ChipMind

### AI-Powered Autonomous RTL Optimization & Chip Design Platform

```text
RTL
 ↓
EDA
 ↓
PPA
 ↓
AI Optimization
 ↓
Formal Verification
 ↓
Physical Design
 ↓
3D Visualization
```

> **Turning RTL optimization from a manual iterative process into an AI-assisted, EDA-verified engineering workflow.**

---

<div align="center">

### ⭐ If you find ChipMind interesting, consider starring the repository!

**Built with ❤️ using AI + EDA + Open Source Hardware Tools**

</div>