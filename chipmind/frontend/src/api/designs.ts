import { apiClient, normalizeApiError } from "./client";
import type { Design, DesignListResponse } from "@/types/design";

export async function listDesigns(projectId?: string): Promise<DesignListResponse> {
  try {
    const { data } = await apiClient.get<DesignListResponse>("/designs", {
      params: projectId ? { project_id: projectId } : undefined,
    });
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getDesign(designId: string): Promise<Design> {
  try {
    const { data } = await apiClient.get<Design>(`/designs/${designId}`);
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function uploadDesign(
  projectId: string,
  file: File,
): Promise<Design> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const { data } = await apiClient.post<Design>("/designs/upload", formData, {
      params: { project_id: projectId },
      headers: { "Content-Type": "multipart/form-data" },
    });

    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export function downloadDesignUrl(designId: string): string {
  return `${apiClient.defaults.baseURL}/designs/${designId}/download`;
}

export async function fetchDesignSource(designId: string): Promise<string> {
  try {
    const { data } = await apiClient.get<string>(
      `/designs/${designId}/download`,
      { responseType: "text" },
    );
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export interface TopModuleCandidates {
  modules: string[];
  suggested_top: string | null;
}

export async function detectTopModule(designId: string): Promise<TopModuleCandidates> {
  try {
    const { data } = await apiClient.get<TopModuleCandidates>(
      `/designs/${designId}/top-module`,
    );
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
