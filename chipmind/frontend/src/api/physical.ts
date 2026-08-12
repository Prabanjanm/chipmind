import { apiClient, normalizeApiError } from "./client";
import type { PhysicalLayout } from "@/types/physical";

export interface PhysicalDesignResult {
  id: string;
  design_id: string;
  project_id: string;
  top_module: string;
  status: string;
  openroad_version: string | null;
  liberty_path: string | null;
  tech_lef_path: string | null;
  cell_lef_path: string | null;
  netlist_path: string | null;
  def_path: string | null;
  json_path: string | null;
  cell_count: number | null;
  net_count: number | null;
  die_width_um: number | null;
  die_height_um: number | null;
  core_width_um: number | null;
  core_height_um: number | null;
  die_area_um2: number | null;
  core_area_um2: number | null;
  placement_status: string | null;
  routing_status: string | null;
  error: string | null;
  created_at: string;
}

export async function runPhysicalDesign(
  designId: string,
  topModule: string,
): Promise<PhysicalDesignResult> {
  try {
    // OpenROAD floorplan + global/detailed placement + routing on a
    // real design can take several minutes.
    const { data } = await apiClient.post<PhysicalDesignResult>(
      `/physical/designs/${designId}`,
      { top_module: topModule },
      { timeout: 20 * 60 * 1000 },
    );
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getPhysicalLayout(designId: string): Promise<PhysicalLayout> {
  try {
    const { data } = await apiClient.get<PhysicalLayout>(
      `/physical/designs/${designId}/layout`,
    );
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
