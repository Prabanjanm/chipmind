import { apiClient, normalizeApiError } from "./client";
import type { Project, ProjectCreate } from "@/types/project";

export async function listProjects(): Promise<Project[]> {
  try {
    const { data } = await apiClient.get<Project[]>("/projects");
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getProject(projectId: string): Promise<Project> {
  try {
    const { data } = await apiClient.get<Project>(`/projects/${projectId}`);
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createProject(payload: ProjectCreate): Promise<Project> {
  try {
    const { data } = await apiClient.post<Project>("/projects", payload);
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  try {
    await apiClient.delete(`/projects/${projectId}`);
  } catch (error) {
    throw normalizeApiError(error);
  }
}
