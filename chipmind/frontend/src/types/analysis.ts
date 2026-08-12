export type PassFail = "passed" | "failed";

export interface ValidationResult {
  status: PassFail;
  return_code: number;
  stdout: string;
  stderr: string;
}

export interface SynthesisMetrics {
  wires: number;
  wire_bits: number;
  public_wires: number;
  public_wire_bits: number;
  ports: number;
  port_bits: number;
  cells: number;
  cell_types: Record<string, number>;
}

export interface SynthesisResult {
  status: PassFail;
  return_code: number;
  metrics: SynthesisMetrics;
  area: { total_cell_area?: number };
  stdout: string;
  stderr: string;
}

export interface CriticalPathCell {
  cell: string;
  type: string;
}

export interface TimingResult {
  status: PassFail;
  error?: string;
  worst_delay: number;
  logic_depth: number;
  critical_path: CriticalPathCell[];
  startpoint: string | null;
  endpoint: string | null;
}

export interface PowerResult {
  status: PassFail;
  error?: string;
  leakage_power_mw: number;
  dynamic_power_mw: number;
  total_power_mw: number;
  assumptions: {
    switching_activity: number;
    clock_frequency_mhz: number;
  };
  unmatched_cells: string[];
}

export type PPABottleneck = "area" | "timing" | "power";

export interface PPASummary {
  area_um2: number;
  delay_ns: number;
  logic_depth: number;
  leakage_power_mw: number;
  dynamic_power_mw: number;
  total_power_mw: number;
}

export interface PPATargets {
  area_um2: number;
  delay_ns: number;
  power_mw: number;
}

export interface PPAUtilization {
  area: number;
  timing: number;
  power: number;
}

export interface PPAResult {
  status: PassFail;
  error?: string;
  summary?: PPASummary;
  targets?: PPATargets;
  utilization?: PPAUtilization;
  bottleneck?: PPABottleneck;
  ranking?: PPABottleneck[];
}

export interface AnalysisResponse {
  id: string;
  design_id: string;
  status: "completed" | "failed";
  validation: ValidationResult | null;
  synthesis: SynthesisResult | null;
  timing: TimingResult | null;
  power: PowerResult | null;
  ppa: PPAResult | null;
}

export interface AnalysisRequest {
  top_module: string;
}
