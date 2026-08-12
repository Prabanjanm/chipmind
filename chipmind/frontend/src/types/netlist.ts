/**
 * The backend does not expose gate-level connectivity (nets between
 * specific cell instances) through any API - Yosys's per-run netlist.json
 * is used internally for timing only and is never returned. What IS real
 * and available is the aggregate cell-type histogram from synthesis
 * (`SynthesisMetrics.cell_types`) plus the critical-path cell sequence
 * from timing analysis.
 *
 * These types model an aggregate "logical composition" graph built only
 * from that real data - never fabricated instance-level nets or module
 * hierarchy the backend doesn't actually know about.
 */

export type CellCategory =
  | "control"
  | "memory"
  | "datapath"
  | "io"
  | "logic"
  | "other";

export interface CellTypeNode {
  id: string;
  cellType: string;
  count: number;
  category: CellCategory;
  onCriticalPath: boolean;
}

export interface LogicCompositionGraph {
  topModule: string;
  totalCells: number;
  nodes: CellTypeNode[];
}
