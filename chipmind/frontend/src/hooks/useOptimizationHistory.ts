import { useCallback, useEffect, useState } from "react";
import type { OptimizationResult } from "@/types/optimization";
import { getOptimizationHistory } from "@/api/optimization";
import { normalizeApiError } from "@/api/client";

export function useOptimizationHistory(filters?: {
  designId?: string;
  projectId?: string;
}) {
  const [history, setHistory] = useState<OptimizationResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getOptimizationHistory(filters);
      setHistory(data.history);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters?.designId, filters?.projectId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { history, loading, error, refetch };
}
