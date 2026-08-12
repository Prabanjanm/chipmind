import { useEffect, useState } from "react";
import type { Design } from "@/types/design";
import { getDesign } from "@/api/designs";
import { normalizeApiError } from "@/api/client";

export function useDesign(designId: string | null) {
  const [design, setDesign] = useState<Design | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!designId) {
      setDesign(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getDesign(designId)
      .then((data) => {
        if (!cancelled) setDesign(data);
      })
      .catch((err) => {
        if (!cancelled) setError(normalizeApiError(err).message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [designId]);

  return { design, loading, error };
}
