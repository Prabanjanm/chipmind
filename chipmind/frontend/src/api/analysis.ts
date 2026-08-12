import { API_BASE_URL, apiClient, normalizeApiError } from "./client";
import type { AnalysisResponse } from "@/types/analysis";

export async function analyzeDesign(
  designId: string,
  topModule: string,
): Promise<AnalysisResponse> {
  const url = `${API_BASE_URL}/analysis/designs/${designId}`;
  console.log(
    `[Analyze Design clicked] POST ${url} { top_module: "${topModule}" }`,
  );

  try {
    const { data } = await apiClient.post<AnalysisResponse>(
      `/analysis/designs/${designId}`,
      { top_module: topModule },
    );
    return data;
  } catch (error) {
    const apiError = normalizeApiError(error);
    console.error(
      `[Analyze Design failed] status=${apiError.status ?? "no response"}`,
      apiError.detail ?? apiError.message,
    );
    throw apiError;
  }
}
