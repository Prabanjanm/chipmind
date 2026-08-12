export type DesignStatus = "uploaded" | "optimized";

export interface Design {
  id: string;
  project_id: string;
  name: string;
  filename: string;
  language: string;
  version: number;
  file_size: number;
  status: DesignStatus;
  created_at: string;
  updated_at: string;
}

export interface DesignListResponse {
  designs: Design[];
  total: number;
}
