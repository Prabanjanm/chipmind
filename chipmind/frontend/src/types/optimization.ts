import type { PPABottleneck, PPAResult, ValidationResult } from "./analysis";

export type EquivalenceStatus = "equivalent" | "not_equivalent" | "error";
export type OptimizationDecision = "accepted" | "rejected";

export interface EquivalenceCheck {
  status: EquivalenceStatus;
  reason: string;
  baseline_design_id: string;
  candidate_design_id: string | null;
  decision: OptimizationDecision;
}

export interface OptimizationRequest {
  top_module: string;
}

export interface OptimizationResult {
  id: string;
  design_id: string;
  project_id: string;
  top_module: string;
  iteration: number;
  max_iterations: number;
  bottleneck_targeted: PPABottleneck | null;
  baseline_rtl: string;
  candidate_rtl: string | null;
  baseline_metrics: PPAResult | null;
  candidate_metrics: PPAResult | null;
  candidate_validation: ValidationResult | null;
  equivalence_check: EquivalenceCheck | null;
  decision: OptimizationDecision;
  reason: string;
  new_design_id: string | null;
  created_at: string;
}

export interface OptimizationHistoryResponse {
  history: OptimizationResult[];
  total: number;
}
