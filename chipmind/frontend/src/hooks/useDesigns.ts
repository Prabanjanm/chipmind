import { useCallback, useEffect, useState } from "react";
import type { Design } from "@/types/design";
import { listDesigns, uploadDesign } from "@/api/designs";
import { normalizeApiError } from "@/api/client";

export function useDesigns(projectId: string | null) {
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!projectId) {
      setDesigns([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await listDesigns(projectId);
      setDesigns(data.designs);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const upload = useCallback(
    async (file: File) => {
      if (!projectId) throw new Error("No project selected");
      const design = await uploadDesign(projectId, file);
      await refetch();
      return design;
    },
    [projectId, refetch],
  );

  return { designs, loading, error, refetch, upload };
}
