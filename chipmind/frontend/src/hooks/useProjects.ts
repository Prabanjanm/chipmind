import { useCallback, useEffect, useState } from "react";
import type { Project, ProjectCreate } from "@/types/project";
import { createProject, listProjects } from "@/api/projects";
import { normalizeApiError } from "@/api/client";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProjects();
      setProjects(data);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const create = useCallback(
    async (payload: ProjectCreate) => {
      const project = await createProject(payload);
      await refetch();
      return project;
    },
    [refetch],
  );

  return { projects, loading, error, refetch, create };
}
