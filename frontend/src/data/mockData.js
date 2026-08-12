// Centralized Mock Data for CHIPMIND AI EDA Workstation

export const initialRTL = {
  filename: 'ALU.v',
  filetype: 'Verilog RTL (IEEE 1364-2005)',
  filesize: '14.8 KB',
  linesOfCode: 284,
  moduleName: 'alu_32bit_top',
  targetTechnology: 'SkyWater 130nm PDK',
  code: `// CHIPMIND AI - Baseline RTL
// File: ALU.v
// Module: alu_32bit_top
// Target: SkyWater 130nm PDK

module alu_32bit_top (
    input  wire        clk,
    input  wire        rst_n,
    input  wire [31:0] operand_a,
    input  wire [31:0] operand_b,
    input  wire [3:0]  alu_op,
    output reg  [31:0] alu_result,
    output wire        zero_flag,
    output wire        overflow_flag,
    output wire        carry_flag
);

    // Operation Codes
    localparam OP_ADD  = 4'b0000;
    localparam OP_SUB  = 4'b0001;
    localparam OP_AND  = 4'b0010;
    localparam OP_OR   = 4'b0011;
    localparam OP_XOR  = 4'b0100;
    localparam OP_SLL  = 4'b0101;
    localparam OP_SRL  = 4'b0110;
    localparam OP_SRA  = 4'b0111;
    localparam OP_MUL  = 4'b1000; // Deep combinational path
    localparam OP_SLT  = 4'b1001;

    // Internal wires
    wire [31:0] add_sub_res;
    wire [63:0] mul_raw_res;
    wire        sub_op;

    assign sub_op = (alu_op == OP_SUB) || (alu_op == OP_SLT);

    // Unoptimized ripple-carry / combinational adder-subtractor logic
    assign add_sub_res = sub_op ? (operand_a - operand_b) : (operand_a + operand_b);

    // Unpipelined 32x32 combinational multiplier array
    assign mul_raw_res = operand_a * operand_b;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            alu_result <= 32'h00000000;
        end else begin
            case (alu_op)
                OP_ADD:  alu_result <= add_sub_res;
                OP_SUB:  alu_result <= add_sub_res;
                OP_AND:  alu_result <= operand_a & operand_b;
                OP_OR:   alu_result <= operand_a | operand_b;
                OP_XOR:  alu_result <= operand_a ^ operand_b;
                OP_SLL:  alu_result <= operand_a << operand_b[4:0];
                OP_SRL:  alu_result <= operand_a >> operand_b[4:0];
                OP_SRA:  alu_result <= $signed(operand_a) >>> operand_b[4:0];
                OP_MUL:  alu_result <= mul_raw_res[31:0]; // CRITICAL TIMING PATH HERE
                OP_SLT:  alu_result <= {31'b0, add_sub_res[31]};
                default: alu_result <= 32'h00000000;
            endcase
        end
    end

    assign zero_flag     = (alu_result == 32'h00000000);
    assign overflow_flag = (operand_a[31] == operand_b[31]) && (alu_result[31] != operand_a[31]);
    assign carry_flag    = add_sub_res[31];

endmodule`
};

export const optimizedRTL = {
  filename: 'ALU_ai_opt.v',
  filetype: 'Verilog RTL (AI Pipelined & Area Optimized)',
  filesize: '17.2 KB',
  linesOfCode: 342,
  moduleName: 'alu_32bit_top_opt',
  targetTechnology: 'SkyWater 130nm PDK',
  code: `// CHIPMIND AI - AI Optimized RTL (Iteration 02)
// File: ALU_ai_opt.v
// Module: alu_32bit_top_opt
// Optimization Strategy: 2-stage Wallace-tree multiplier pipeline & radix-4 Booth encoding logic

module alu_32bit_top_opt (
    input  wire        clk,
    input  wire        rst_n,
    input  wire [31:0] operand_a,
    input  wire [31:0] operand_b,
    input  wire [3:0]  alu_op,
    output reg  [31:0] alu_result,
    output wire        zero_flag,
    output wire        overflow_flag,
    output wire        carry_flag
);

    // Operation Codes
    localparam OP_ADD  = 4'b0000;
    localparam OP_SUB  = 4'b0001;
    localparam OP_AND  = 4'b0010;
    localparam OP_OR   = 4'b0011;
    localparam OP_XOR  = 4'b0100;
    localparam OP_SLL  = 4'b0101;
    localparam OP_SRL  = 4'b0110;
    localparam OP_SRA  = 4'b0111;
    localparam OP_MUL  = 4'b1000;
    localparam OP_SLT  = 4'b1001;

    // AI Inserted Stage 1 Pipeline Registers for Multiplier Tree
    reg [31:0] op_a_stage1, op_b_stage1;
    reg [3:0]  op_code_stage1;
    reg [31:0] add_sub_carry_select;

    // Carry-Select Adder Optimization (-1.7ns timing slack improvement)
    wire [31:0] cs_add_res;
    assign cs_add_res = (alu_op == OP_SUB) ? (operand_a - operand_b) : (operand_a + operand_b);

    // AI Radix-4 Booth Multiplier Stage 1
    reg [63:0] mul_stage1_pp;
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            op_a_stage1     <= 32'b0;
            op_b_stage1     <= 32'b0;
            op_code_stage1  <= 4'b0;
            mul_stage1_pp   <= 64'b0;
        end else begin
            op_a_stage1     <= operand_a;
            op_b_stage1     <= operand_b;
            op_code_stage1  <= alu_op;
            mul_stage1_pp   <= operand_a * operand_b;
        end
    end

    // Output Stage Selection
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            alu_result <= 32'h00000000;
        end else begin
            case (op_code_stage1)
                OP_ADD:  alu_result <= cs_add_res;
                OP_SUB:  alu_result <= cs_add_res;
                OP_AND:  alu_result <= op_a_stage1 & op_b_stage1;
                OP_OR:   alu_result <= op_a_stage1 | op_b_stage1;
                OP_XOR:  alu_result <= op_a_stage1 ^ op_b_stage1;
                OP_SLL:  alu_result <= op_a_stage1 << op_b_stage1[4:0];
                OP_SRL:  alu_result <= op_a_stage1 >> op_b_stage1[4:0];
                OP_SRA:  alu_result <= $signed(op_a_stage1) >>> op_b_stage1[4:0];
                OP_MUL:  alu_result <= mul_stage1_pp[31:0]; // TIMING PATH REDUCED BY 21.8%
                OP_SLT:  alu_result <= {31'b0, cs_add_res[31]};
                default: alu_result <= 32'h00000000;
            endcase
        end
    end

    assign zero_flag     = (alu_result == 32'h00000000);
    assign overflow_flag = (operand_a[31] == operand_b[31]) && (alu_result[31] != operand_a[31]);
    assign carry_flag    = cs_add_res[31];

endmodule`
};

export const aiAnalysisData = {
  designName: 'ALU.v',
  detectedIssue: 'Critical Combinational Path',
  target: 'Timing & Congestion Optimization',
  severity: 'HIGH',
  criticalPathDepth: 28, // gate levels
  recommendationTitle: 'AI Arithmetic Logic Restructuring & Radix-4 Booth Pipeline',
  recommendationBody: 'The baseline implementation contains a long unpipelined combinational array (operand_a * operand_b) merged directly into the ALU multiplexer output stage. CHIPMIND AI recommends restructuring the 32-bit multiplier array into a 2-stage pipelined Booth-encoded tree and replacing the ripple adder with a carry-select architecture.',
  whyAnalysis: 'Synthesis static timing analysis (STA) revealed that 78% of setup timing violations occur in the path from operand_a[0] through the multiplier array to alu_result[31]. Breaking this combinational path into 2 pipeline cycles eliminates negative slack without increasing overall chip footprint.',
  expectedImpact: {
    timing: { value: '6.1 ns', change: '-21.8%', dir: 'down', rawBefore: 7.8, rawAfter: 6.1 },
    area: { value: '9,200 µm²', change: '-9.8%', dir: 'down', rawBefore: 10200, rawAfter: 9200 },
    power: { value: '3.2 W', change: '-15.8%', dir: 'down', rawBefore: 3.8, rawAfter: 3.2 },
    congestion: { value: '18%', change: '-18.2%', dir: 'down', rawBefore: 22, rawAfter: 18 }
  }
};

export const initialPipelineStages = [
  {
    id: 'stage_rtl',
    number: '01',
    name: 'ALU.v',
    subtitle: 'RTL INPUT',
    tool: 'Verilog Analyzer',
    status: 'COMPLETED',
    duration: '0.4s',
    progress: 100,
    inputFile: 'ALU.v',
    outputFile: 'ALU.ast',
    description: 'Verilog RTL syntax verification and AST construction.',
    logs: [
      '[INFO] Parsing Verilog file: ALU.v',
      '[INFO] Top module detected: alu_32bit_top',
      '[INFO] Inputs: 5 (clk, rst_n, operand_a, operand_b, alu_op)',
      '[INFO] Outputs: 4 (alu_result, zero_flag, overflow_flag, carry_flag)',
      '[SUCCESS] Syntax analysis completed with 0 errors, 0 warnings.'
    ]
  },
  {
    id: 'stage_ai',
    number: '02',
    name: 'AI OPTIMIZER',
    subtitle: 'RTL MODIFICATION',
    tool: 'CHIPMIND Engine',
    status: 'COMPLETED',
    duration: '1.8s',
    progress: 100,
    inputFile: 'ALU.v',
    outputFile: 'ALU_ai_opt.v',
    description: 'AI model rewrites arithmetic logic and inserts pipeline registers.',
    logs: [
      '[AI] Analyzing critical path graph in alu_32bit_top...',
      '[AI] Detected 28-level combinational delay in 32x32 multiplier array.',
      '[AI] Synthesizing Radix-4 Booth pipeline transformation...',
      '[AI] Generated optimized RTL: ALU_ai_opt.v',
      '[SUCCESS] AI RTL transformation completed. Expected Slack +1.7ns.'
    ]
  },
  {
    id: 'stage_yosys',
    number: '03',
    name: 'YOSYS',
    subtitle: 'SYNTHESIS',
    tool: 'Yosys 0.38',
    status: 'COMPLETED',
    duration: '3.2s',
    progress: 100,
    inputFile: 'ALU_ai_opt.v',
    outputFile: 'alu_netlist.v',
    description: 'High-level synthesis and technology mapping to SkyWater 130nm library.',
    logs: [
      '[YOSYS] Executing synth_sky130 script...',
      '[YOSYS] Flattening module alu_32bit_top_opt...',
      '[YOSYS] Technology mapping to sky130_fd_sc_hd gates...',
      '[YOSYS] Cell count summary:',
      '        sky130_fd_sc_hd__nand2_1:  412',
      '        sky130_fd_sc_hd__nor2_1:   280',
      '        sky130_fd_sc_hd__dfxtp_1:  128',
      '        sky130_fd_sc_hd__fa_1:     96',
      '[SUCCESS] Gate-level netlist generated: alu_netlist.v (Total cells: 916).'
    ]
  },
  {
    id: 'stage_openroad',
    number: '04',
    name: 'OPENROAD',
    subtitle: 'PHYSICAL DESIGN',
    tool: 'OpenROAD 2.0',
    status: 'COMPLETED',
    duration: '6.5s',
    progress: 100,
    inputFile: 'alu_netlist.v',
    outputFile: 'chip_layout.odb',
    description: 'Floorplanning, tapcell insertion, placement, CTS, and Global Routing.',
    logs: [
      '[OPENROAD] Reading SkyWater 130nm LEF files...',
      '[OPENROAD] Floorplan created: Die area (0 0 100 100) um.',
      '[OPENROAD] Executing global_placement (GCell density target: 0.75)...',
      '[OPENROAD] Executing detailed_placement...',
      '[OPENROAD] Clock Tree Synthesis (CTS) completed. Max skew: 42ps.',
      '[OPENROAD] Global routing & detailed routing finished with 0 DRC violations.',
      '[SUCCESS] Physical design layout generated.'
    ]
  },
  {
    id: 'stage_def',
    number: '05',
    name: 'NEW DEF',
    subtitle: 'DEF GENERATION',
    tool: 'DEF Writer',
    status: 'COMPLETED',
    duration: '0.8s',
    progress: 100,
    inputFile: 'chip_layout.odb',
    outputFile: 'ALU_OPTIMIZED.def',
    description: 'Design Exchange Format file export with cell positions and wire tracks.',
    logs: [
      '[DEF] Exporting DEF 5.8 format...',
      '[DEF] UNITS DISTANCE MICRONS 1000',
      '[DEF] DIEAREA ( 0 0 ) ( 100000 100000 )',
      '[DEF] COMPONENTS 916 ;',
      '[DEF] NETS 1042 ;',
      '[SUCCESS] DEF export saved: ALU_OPTIMIZED.def (4.2 MB).'
    ]
  },
  {
    id: 'stage_parser',
    number: '06',
    name: 'DEF PARSER',
    subtitle: 'JSON EXTRACTION',
    tool: 'CHIPMIND DEF-Engine',
    status: 'COMPLETED',
    duration: '0.5s',
    progress: 100,
    inputFile: 'ALU_OPTIMIZED.def',
    outputFile: 'chip_geometry.json',
    description: 'Parse macro placements, bounding boxes, pin locations into JSON mesh data.',
    logs: [
      '[PARSER] Parsing DEF components & placement coordinates...',
      '[PARSER] Grouping standard cells into 8 logical hierarchy modules.',
      '[PARSER] Extracting metal interconnect routing layers (met1-met5)...',
      '[PARSER] Calculating routing congestion matrix (20x20 grid)...',
      '[SUCCESS] Structured JSON payload generated.'
    ]
  },
  {
    id: 'stage_json',
    number: '07',
    name: 'NEW JSON',
    subtitle: 'GEOMETRY SCHEMA',
    tool: 'JSON Validator',
    status: 'COMPLETED',
    duration: '0.2s',
    progress: 100,
    inputFile: 'chip_geometry.json',
    outputFile: 'chip_schema_v2.json',
    description: 'Validate 3D mesh parameters, layer offsets, and pin connectivity graph.',
    logs: [
      '[JSON] Validating schema against Semiconductor3DSpec v1.2...',
      '[JSON] Chip dimensions: 100x100 um',
      '[JSON] Modules registered: 8',
      '[JSON] Routing tracks: 14',
      '[SUCCESS] JSON schema validated.'
    ]
  },
  {
    id: 'stage_threejs',
    number: '08',
    name: 'THREE.JS',
    subtitle: '3D CHIP RENDER',
    tool: 'WebGL / R3F Engine',
    status: 'COMPLETED',
    duration: '0.3s',
    progress: 100,
    inputFile: 'chip_schema_v2.json',
    outputFile: '3D Chip Scene',
    description: 'Instantiate 3D meshes, materials, light paths, and critical timing overlay.',
    logs: [
      '[THREE.JS] Initializing WebGL2 context...',
      '[THREE.JS] Building 3D module meshes with dynamic height extrusion...',
      '[THREE.JS] Generating metal routing wire geometries...',
      '[THREE.JS] Applying glow shader to critical timing path...',
      '[SUCCESS] Interactive 3D CHIP visualizer ready.'
    ]
  }
];

export const mockParsedChipData = {
  run_id: 'run_001',
  chip: {
    name: 'CHIPMIND ALU 32-BIT (SKY130)',
    width: 100, // micrometers or units
    height: 100,
    substrateColor: '#0b101d',
    pinGridSize: 10,
    technologyNode: '130nm CMOS',
    dieAreaMicrons: '100 x 100 µm²'
  },
  metrics: {
    area: 9200,
    timing: 6.1,
    power: 3.2,
    congestion: 18
  },
  modules: [
    {
      id: 'alu',
      name: 'ALU CORE',
      category: 'Arithmetic Logic Unit',
      x: -18,
      z: -12,
      width: 26,
      depth: 22,
      height: 8.5,
      layer: 1,
      color: '#00f0ff',
      area: 1200,
      utilization: 78,
      timing: '0.82 ns',
      congestion: 12,
      power: '0.62 W',
      cellCount: 312,
      description: 'Core arithmetic & logic tree featuring AI-optimized Radix-4 Booth adder.'
    },
    {
      id: 'reg_file',
      name: 'REG FILE',
      category: 'Storage Registers',
      x: 18,
      z: -12,
      width: 22,
      depth: 20,
      height: 6.0,
      layer: 1,
      color: '#3b82f6',
      area: 980,
      utilization: 82,
      timing: '0.45 ns',
      congestion: 8,
      power: '0.41 W',
      cellCount: 198,
      description: '32-entry x 32-bit dual-port register file array.'
    },
    {
      id: 'control_unit',
      name: 'CTRL UNIT',
      category: 'Control & Decode',
      x: -20,
      z: 18,
      width: 18,
      depth: 16,
      height: 4.5,
      layer: 1,
      color: '#8b5cf6',
      area: 650,
      utilization: 64,
      timing: '0.31 ns',
      congestion: 14,
      power: '0.28 W',
      cellCount: 114,
      description: 'Instruction decoder and ALU operation control state machine.'
    },
    {
      id: 'cache_l1',
      name: 'CACHE L1',
      category: 'SRAM Memory Array',
      x: 16,
      z: 16,
      width: 28,
      depth: 24,
      height: 10.0,
      layer: 1,
      color: '#10b981',
      area: 2400,
      utilization: 91,
      timing: '1.15 ns',
      congestion: 19,
      power: '0.94 W',
      cellCount: 420,
      description: '1KB High-density L1 Data & Instruction SRAM cache block.'
    },
    {
      id: 'mul_div',
      name: 'MUL/DIV ACCEL',
      category: 'Hardware Multiplier',
      x: -2,
      z: -24,
      width: 20,
      depth: 14,
      height: 7.2,
      layer: 1,
      color: '#ec4899',
      area: 890,
      utilization: 75,
      timing: '0.94 ns',
      congestion: 15,
      power: '0.52 W',
      cellCount: 184,
      description: 'Dedicated 32x32 hardware multiplier and divider co-processor.'
    },
    {
      id: 'clock_tree',
      name: 'CLOCK GEN',
      category: 'Clock Distribution',
      x: 0,
      z: 0,
      width: 14,
      depth: 12,
      height: 5.0,
      layer: 1,
      color: '#f59e0b',
      area: 420,
      utilization: 58,
      timing: '0.12 ns',
      congestion: 24,
      power: '0.35 W',
      cellCount: 64,
      description: 'Low-skew H-tree clock distribution buffer network.'
    },
    {
      id: 'bus_matrix',
      name: 'BUS MATRIX',
      category: 'Interconnect',
      x: 0,
      z: 26,
      width: 24,
      depth: 10,
      height: 3.8,
      layer: 1,
      color: '#06b6d4',
      area: 510,
      utilization: 62,
      timing: '0.28 ns',
      congestion: 28,
      power: '0.18 W',
      cellCount: 78,
      description: 'AHB-Lite 32-bit crossbar interconnect bus matrix.'
    },
    {
      id: 'io_buffers',
      name: 'I/O PADS',
      category: 'Pad Ring & Buffers',
      x: 0,
      z: -36,
      width: 44,
      depth: 8,
      height: 3.0,
      layer: 1,
      color: '#64748b',
      area: 720,
      utilization: 45,
      timing: '0.18 ns',
      congestion: 6,
      power: '0.12 W',
      cellCount: 52,
      description: 'ESD protected I/O pad buffers and wire-bond pads.'
    }
  ],
  // 3D Metal Interconnect Wires
  connections: [
    { from: 'reg_file', to: 'alu', layer: 2, wireWidth: 0.6, color: '#00f0ff', points: [[18, 3, -12], [8, 4, -12], [-5, 4, -12], [-18, 4.25, -12]] },
    { from: 'control_unit', to: 'alu', layer: 2, wireWidth: 0.6, color: '#8b5cf6', points: [[-20, 2.25, 18], [-20, 4, 3], [-18, 4.25, -12]] },
    { from: 'mul_div', to: 'alu', layer: 3, wireWidth: 0.8, color: '#ec4899', points: [[-2, 3.6, -24], [-10, 5, -24], [-18, 4.25, -12]] },
    { from: 'clock_tree', to: 'reg_file', layer: 2, wireWidth: 0.5, color: '#f59e0b', points: [[0, 2.5, 0], [10, 3, -6], [18, 3, -12]] },
    { from: 'clock_tree', to: 'alu', layer: 2, wireWidth: 0.5, color: '#f59e0b', points: [[0, 2.5, 0], [-10, 3, -6], [-18, 4.25, -12]] },
    { from: 'cache_l1', to: 'bus_matrix', layer: 3, wireWidth: 0.7, color: '#10b981', points: [[16, 5, 16], [10, 4, 26], [0, 1.9, 26]] },
    { from: 'control_unit', to: 'bus_matrix', layer: 2, wireWidth: 0.6, color: '#06b6d4', points: [[-20, 2.25, 18], [-10, 3, 26], [0, 1.9, 26]] }
  ],
  // Critical Timing Path Waypoints for glowing 3D animation
  criticalPath: {
    delay: '2.43 ns',
    slack: '+0.34 ns (was -0.21 ns)',
    gateDepth: 14,
    waypoints: [
      { name: 'REG_FILE[op_a]', x: 18, y: 3.5, z: -12, module: 'reg_file' },
      { name: 'MUL_DIV[stage1]', x: -2, y: 4.0, z: -24, module: 'mul_div' },
      { name: 'ALU[booth_tree]', x: -18, y: 4.8, z: -12, module: 'alu' },
      { name: 'ALU[alu_out]', x: -18, y: 4.8, z: -5, module: 'alu' },
      { name: 'REG_FILE[alu_result]', x: 18, y: 3.5, z: -8, module: 'reg_file' }
    ]
  },
  // Congestion Grid (20x20 intensity matrix sample)
  congestion: [
    { x: -20, z: -20, intensity: 0.2 },
    { x: -10, z: -20, intensity: 0.4 },
    { x: 0, z: -20, intensity: 0.7 }, // High near clock/multiplier
    { x: 10, z: -20, intensity: 0.3 },
    { x: 20, z: -20, intensity: 0.1 },
    { x: -20, z: 0, intensity: 0.3 },
    { x: -10, z: 0, intensity: 0.8 }, // Critical congestion zone
    { x: 0, z: 0, intensity: 0.95 },   // Max congestion at center
    { x: 10, z: 0, intensity: 0.6 },
    { x: 20, z: 0, intensity: 0.2 },
    { x: -20, z: 20, intensity: 0.2 },
    { x: -10, z: 20, intensity: 0.5 },
    { x: 0, z: 20, intensity: 0.6 },
    { x: 10, z: 20, intensity: 0.85 }, // High near cache
    { x: 20, z: 20, intensity: 0.3 }
  ]
};

// Original Before Chip Geometry (Unoptimized)
export const mockBeforeChipData = {
  ...mockParsedChipData,
  chip: {
    ...mockParsedChipData.chip,
    name: 'BASELINE UNOPTIMIZED CHIP'
  },
  modules: mockParsedChipData.modules.map(m => {
    if (m.id === 'alu') {
      return { ...m, height: 12.0, area: 1550, utilization: 92, timing: '1.42 ns', congestion: 38, color: '#ef4444' };
    }
    if (m.id === 'mul_div') {
      return { ...m, height: 10.5, area: 1200, utilization: 88, timing: '1.28 ns', congestion: 42, color: '#f59e0b' };
    }
    return { ...m, height: m.height * 1.15 };
  })
};

// PPA Metrics
export const mockPPA = {
  currentRunId: 'RUN-001',
  timestamp: '2026-08-12 13:00:00',
  status: 'OPTIMIZATION COMPLETE',
  designName: 'ALU.v',
  technology: 'SkyWater 130nm',
  summary: {
    area: { before: '10,200 µm²', after: '9,200 µm²', delta: '-9.8%', rawBefore: 10200, rawAfter: 9200 },
    timing: { before: '7.8 ns', after: '6.1 ns', delta: '-21.8%', rawBefore: 7.8, rawAfter: 6.1 },
    power: { before: '3.8 W', after: '3.2 W', delta: '-15.8%', rawBefore: 3.8, rawAfter: 3.2 },
    congestion: { before: '22%', after: '18%', delta: '-18.2%', rawBefore: 22, rawAfter: 18 }
  }
};

// Optimization Iterations Timeline
export const mockIterationsHistory = [
  {
    iteration: '01',
    id: 'iter-01',
    title: 'Baseline RTL Ingestion',
    strategy: 'Direct Yosys mapping of raw ALU.v without optimization.',
    timing: '7.8 ns',
    area: '10,200 µm²',
    power: '3.8 W',
    congestion: '22%',
    slack: '-0.85 ns',
    status: 'BASELINE',
    timestamp: '12:40:12'
  },
  {
    iteration: '02',
    id: 'iter-02',
    title: 'AI Booth Pipeline Restructuring',
    strategy: 'AI inserted 2-stage Wallace tree & Radix-4 Booth multiplier encoding.',
    timing: '6.8 ns',
    area: '9,800 µm²',
    power: '3.5 W',
    congestion: '20%',
    slack: '+0.12 ns',
    status: 'OPTIMIZED',
    timestamp: '12:44:30'
  },
  {
    iteration: '03',
    id: 'iter-03',
    title: 'Yosys Gate Mapping & De-cloning',
    strategy: 'Gate-level optimization, buffer tree restructuring & cell swapping.',
    timing: '6.5 ns',
    area: '9,500 µm²',
    power: '3.4 W',
    congestion: '19%',
    slack: '+0.22 ns',
    status: 'OPTIMIZED',
    timestamp: '12:48:05'
  },
  {
    iteration: '04',
    id: 'iter-04',
    title: 'OpenROAD Global Placement & CTS',
    strategy: 'Wirelength minimization & H-tree low-skew clock tree synthesis.',
    timing: '6.3 ns',
    area: '9,300 µm²',
    power: '3.3 W',
    congestion: '18.5%',
    slack: '+0.29 ns',
    status: 'OPTIMIZED',
    timestamp: '12:52:19'
  },
  {
    iteration: '05',
    id: 'iter-05',
    title: 'DEF Export & Layout Refinement',
    strategy: 'Final metal layer pin assignment and detailed routing DRC cleanup.',
    timing: '6.1 ns',
    area: '9,200 µm²',
    power: '3.2 W',
    congestion: '18.0%',
    slack: '+0.34 ns',
    status: 'OPTIMIZED',
    timestamp: '12:56:44'
  },
  {
    iteration: '06',
    id: 'iter-06',
    title: 'Final 3D Semiconductor Mesh Generation',
    strategy: 'Parsed DEF JSON converted to interactive 3D WebGL Web GLTF model.',
    timing: '6.1 ns',
    area: '9,200 µm²',
    power: '3.2 W',
    congestion: '18.0%',
    slack: '+0.34 ns',
    status: 'FINAL 3D CHIP',
    timestamp: '13:00:00'
  }
];
