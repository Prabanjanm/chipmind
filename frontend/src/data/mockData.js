// CHIPMIND AI - Master Mock Data Repository

export const MOCK_PROJECTS = [
  { id: 'proj-1', name: 'riscv_rv32imf_core.v', technology: 'SkyWater 130nm', clockFreq: '250 MHz', status: 'Optimizing' },
  { id: 'proj-2', name: 'matrix_mult_accel.sv', technology: 'GF 180nm', clockFreq: '500 MHz', status: 'Verified' },
  { id: 'proj-3', name: 'crypto_aes256_unit.v', technology: 'TSMC 28nm', clockFreq: '800 MHz', status: 'Baseline' },
  { id: 'proj-4', name: 'eth_mac_controller.v', technology: 'SkyWater 130nm', clockFreq: '125 MHz', status: 'Optimizing' }
];

export const MOCK_DASHBOARD_METRICS = {
  area: {
    current: 9200,
    previous: 10500,
    unit: 'µm²',
    improvement: 12.4,
    direction: 'down', // down is good for area
    label: 'Area Utilization',
    sparkline: [11200, 10800, 10500, 9800, 9200],
  },
  timing: {
    current: 6.1,
    previous: 8.2,
    unit: 'ns',
    improvement: 25.6,
    direction: 'down', // down is good for latency/timing path delay
    label: 'Critical Path Delay',
    sparkline: [9.5, 8.8, 8.2, 7.1, 6.1],
  },
  power: {
    current: 3.2,
    previous: 3.8,
    unit: 'W',
    improvement: 15.8,
    direction: 'down', // down is good for power consumption
    label: 'Total Power (Dynamic+Leakage)',
    sparkline: [4.2, 4.0, 3.8, 3.5, 3.2],
  },
  congestion: {
    current: 18,
    previous: 23.1,
    unit: '%',
    improvement: 22.1,
    direction: 'down', // down is good for wire congestion
    label: 'Peak Wire Congestion',
    sparkline: [28, 25, 23.1, 20, 18],
  }
};

export const MOCK_AI_STATUS = {
  status: 'ACTIVE_OPTIMIZING',
  iteration: 4,
  totalIterations: 10,
  activeAgent: 'Timing & Pipeline Agent (Gemini-Engineered)',
  lastActionTime: '2 mins ago',
  progressPercent: 78,
  agentActivity: [
    { timestamp: '10:42:15', agent: 'Orchestrator', action: 'Initiated Iteration 4 PPA evaluation pass', status: 'completed' },
    { timestamp: '10:42:28', agent: 'Yosys Logic Synthesizer', action: 'Extracted RTL gate counts and cell area breakdown', status: 'completed' },
    { timestamp: '10:42:45', agent: 'OpenROAD Timing Engine', action: 'Detected critical path bottleneck in ALU execution stage 2', status: 'warning' },
    { timestamp: '10:43:02', agent: 'Gemini Optimization Agent', action: 'Formulated 2-stage pipeline register insertion strategy', status: 'in_progress' },
  ]
};

export const MOCK_GEMINI_RECOMMENDATION = {
  id: 'rec-iter-4',
  problem: 'Critical timing path bottleneck detected in 32-bit ALU execution stage (Multiplier-Accumulate net). Delay slack: -0.42ns.',
  priority: 'HIGH',
  recommendation: 'Insert 2-stage pipeline registers into ALU execution path & apply operand isolation gating.',
  reasoning: 'Splitting the 32-bit MAC combinatorial cloud reduces logic depth from 28 gates to 14 gates per cycle, recovering 1.56ns delay slack while maintaining throughput.',
  expectedImpact: [
    { metric: 'Timing', change: '-18%', positive: true, note: '6.1ns → 5.0ns' },
    { metric: 'Area', change: '+4%', positive: false, note: 'Minor flop overhead (+368 µm²)' },
    { metric: 'Power', change: '-7%', positive: true, note: 'Operand isolation saves dynamic switching power' }
  ],
  suggestedAction: 'Apply pipelining transformation to riscv_alu.v (lines 142-185)',
  codeSnippet: `// Suggested RTL Pipeline Transformation
always @(posedge clk or negedge rst_n) begin
  if (!rst_n) begin
    alu_stage1_reg <= 32'b0;
    alu_valid_reg  <= 1'b0;
  end else if (operand_isolate_en) begin
    alu_stage1_reg <= op_a * op_b; // Pipelined multiply
    alu_valid_reg  <= in_valid;
  end
end`
};

export const MOCK_PPA_HISTORY = [
  { iteration: 'Baseline', area: 11200, timing: 9.5, power: 4.2, congestion: 28, strategy: 'Initial Unoptimized Netlist' },
  { iteration: 'Iter 1', area: 10500, timing: 8.8, power: 4.0, congestion: 25, strategy: 'Area-Driven Technology Mapping' },
  { iteration: 'Iter 2', area: 9800, timing: 8.2, power: 3.8, congestion: 23, strategy: 'Clock Gating & Buffer Sizing' },
  { iteration: 'Iter 3', area: 9500, timing: 7.1, power: 3.5, congestion: 20, strategy: 'Retiming & Wire Optimization' },
  { iteration: 'Iter 4', area: 9200, timing: 6.1, power: 3.2, congestion: 18, strategy: 'Sub-module Pin Swapping' },
];

export const MOCK_OPTIMIZATION_RUNS = [
  { runId: 'RUN-8921', designName: 'riscv_rv32imf_core.v', timestamp: '2026-08-11 10:40', strategy: 'Multi-Objective PPA Auto-Tuning', status: 'In Progress', ppaImprovement: '+21.4%', iterations: 4 },
  { runId: 'RUN-8845', designName: 'matrix_mult_accel.sv', timestamp: '2026-08-10 16:15', strategy: 'Timing Slack Elimination', status: 'Completed', ppaImprovement: '+28.9%', iterations: 6 },
  { runId: 'RUN-8790', designName: 'crypto_aes256_unit.v', timestamp: '2026-08-09 14:02', strategy: 'Power-Focused Clock Gating', status: 'Completed', ppaImprovement: '+19.2%', iterations: 5 },
  { runId: 'RUN-8612', designName: 'eth_mac_controller.v', timestamp: '2026-08-08 09:30', strategy: 'Area Reduction & Gate Merging', status: 'Completed', ppaImprovement: '+14.6%', iterations: 3 }
];

export const MOCK_FLOORPLAN_MODULES = [
  {
    id: 'cpu_core_0',
    label: 'CPU CORE 0',
    type: 'Processing Core',
    x: 40,
    y: 40,
    width: 220,
    height: 180,
    color: '#1E293B',
    stroke: '#00F0FF',
    area: 2850,
    power: 1.15,
    congestion: 14,
    gateCount: 42500,
    temperature: '48.2 °C',
    critical: false,
    description: '32-bit RISC-V Integer Pipeline & Fetch Unit'
  },
  {
    id: 'cpu_core_1',
    label: 'CPU CORE 1',
    type: 'Processing Core',
    x: 280,
    y: 40,
    width: 220,
    height: 180,
    color: '#1E293B',
    stroke: '#3B82F6',
    area: 2850,
    power: 1.10,
    congestion: 12,
    gateCount: 42100,
    temperature: '46.8 °C',
    critical: false,
    description: 'Secondary execution core with vector extensions'
  },
  {
    id: 'vector_alu',
    label: 'VECTOR ALU',
    type: 'Arithmetic Engine',
    x: 40,
    y: 240,
    width: 220,
    height: 140,
    color: '#1E1B4B',
    stroke: '#EF4444',
    area: 1950,
    power: 0.95,
    congestion: 26,
    gateCount: 31200,
    temperature: '62.4 °C',
    critical: true, // Critical path bottleneck module
    description: '32-bit SIMD Multiplication & Accumulation Array (Timing Critical Path)'
  },
  {
    id: 'l1_cache',
    label: 'L1 CACHE (I/D)',
    type: 'Memory',
    x: 520,
    y: 40,
    width: 140,
    height: 340,
    color: '#0F172A',
    stroke: '#10B981',
    area: 1400,
    power: 0.35,
    congestion: 8,
    gateCount: 18900,
    temperature: '41.0 °C',
    critical: false,
    description: '32KB 4-way Set Associative Instruction & Data SRAM'
  },
  {
    id: 'l2_cache',
    label: 'L2 SHARED CACHE',
    type: 'Memory',
    x: 40,
    y: 400,
    width: 460,
    height: 120,
    color: '#0F172A',
    stroke: '#8B5CF6',
    area: 2100,
    power: 0.42,
    congestion: 15,
    gateCount: 29800,
    temperature: '43.5 °C',
    critical: false,
    description: '256KB Unified L2 Cache Controller & Memory Bank'
  },
  {
    id: 'control_unit',
    label: 'CONTROL & DECODE',
    type: 'Logic Unit',
    x: 280,
    y: 240,
    width: 220,
    height: 140,
    color: '#1E293B',
    stroke: '#00F0FF',
    area: 1100,
    power: 0.28,
    congestion: 18,
    gateCount: 16400,
    temperature: '44.1 °C',
    critical: true,
    description: 'Hazard detection, branch predictor & instruction decoder'
  },
  {
    id: 'bus_interconnect',
    label: 'AXI4 INTERCONNECT BUS',
    type: 'Routing Network',
    x: 520,
    y: 400,
    width: 140,
    height: 120,
    color: '#1E293B',
    stroke: '#F59E0B',
    area: 650,
    power: 0.18,
    congestion: 32, // Congestion hotspot
    gateCount: 8900,
    temperature: '51.0 °C',
    critical: false,
    description: 'Crossbar matrix router & arbitration logic'
  }
];

export const MOCK_TIMING_CRITICAL_PATH = {
  totalDelay: '6.10 ns',
  targetSlack: '-0.42 ns',
  startPoint: 'control_unit / branch_dec_reg_12',
  endPoint: 'vector_alu / mac_accum_reg_31',
  logicDepth: 24,
  pathNodes: [
    { x: 330, y: 280, name: 'Control Decode Reg', delay: '0.00 ns' },
    { x: 370, y: 310, name: 'Hazard Mux Net', delay: '1.12 ns' },
    { x: 210, y: 310, name: 'ALU Operand Bus', delay: '2.45 ns' },
    { x: 150, y: 290, name: '32-bit MAC Cloud', delay: '4.88 ns' },
    { x: 110, y: 260, name: 'Accumulator Flop', delay: '6.10 ns' },
  ]
};

export const MOCK_CONGESTION_HOTSPOTS = [
  { x: 280, y: 240, width: 80, height: 60, intensity: 'high', label: 'ALU-Control Bus (32%)' },
  { x: 520, y: 400, width: 140, height: 50, intensity: 'medium', label: 'AXI Crossbar (28%)' },
  { x: 200, y: 150, width: 100, height: 40, intensity: 'low', label: 'Core Interconnect (19%)' },
];

export const MOCK_UPLOAD_ANALYSIS_STEPS = [
  { step: 1, name: 'RTL Syntax & Verilog AST Validation', duration: '0.8s', status: 'pending' },
  { step: 2, name: 'Yosys Logic Synthesis & Gate Mapping', duration: '2.4s', status: 'pending' },
  { step: 3, name: 'OpenROAD Static Timing Analysis (STA)', duration: '1.9s', status: 'pending' },
  { step: 4, name: 'PPA Metric Extraction & Floorplan Generation', duration: '1.1s', status: 'pending' },
];
