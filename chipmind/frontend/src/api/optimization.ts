import { apiClient, normalizeApiError } from "./client";
import type {
  OptimizationHistoryResponse,
  OptimizationResult,
} from "@/types/optimization";

export async function optimizeDesign(
  designId: string,
  topModule: string,
): Promise<OptimizationResult> {
  try {
    // The backend now retries up to `max_optimization_iterations` (10)
    // candidates before giving up, each involving a Gemini call + eqy +
    // a full synthesis/timing/power pass - comfortably longer than the
    // client default timeout, so this call gets a generous override.
    const { data } = await apiClient.post<OptimizationResult>(
      `/optimization/designs/${designId}`,
      { top_module: topModule },
      { timeout: 20 * 60 * 1000 },
    );
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getOptimizationHistory(filters?: {
  designId?: string;
  projectId?: string;
}): Promise<OptimizationHistoryResponse> {
  try {
    const { data } = await apiClient.get<OptimizationHistoryResponse>(
      "/optimization/history",
      {
        params: {
          design_id: filters?.designId,
          project_id: filters?.projectId,
        },
      },
    );
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
