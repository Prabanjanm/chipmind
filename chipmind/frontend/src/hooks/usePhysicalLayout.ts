import { useCallback, useEffect, useState } from "react";
import type { PhysicalLayout } from "@/types/physical";
import { getPhysicalLayout, runPhysicalDesign } from "@/api/physical";
import { normalizeApiError } from "@/api/client";
import type { PhysicalDesignResult } from "@/api/physical";

/**
 * Physical layout, sourced only from a real OpenROAD run:
 *   RTL -> Yosys/ABC (Nangate45) -> OpenROAD -> DEF -> parser -> JSON
 *
 * `checkExisting` fetches whatever the backend already has for this
 * design (404 -> "not available", never fabricated). `run` triggers a
 * fresh OpenROAD run and refetches on success - it does not run
 * automatically, since it is a multi-minute EDA job the user must
 * explicitly kick off.
 */
export function usePhysicalLayout(designId: string | null) {
  const [layout, setLayout] = useState<PhysicalLayout | null>(null);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [lastRun, setLastRun] = useState<PhysicalDesignResult | null>(null);

  const checkExisting = useCallback(async () => {
    if (!designId) {
      setLayout(null);
      setChecked(true);
      return;
    }

    setLoading(true);

    try {
      const data = await getPhysicalLayout(designId);
      setLayout(data);
    } catch {
      setLayout(null);
    } finally {
      setLoading(false);
      setChecked(true);
    }
  }, [designId]);

  useEffect(() => {
    checkExisting();
  }, [checkExisting]);

  const run = useCallback(
    async (topModule: string) => {
      if (!designId || !topModule.trim()) return null;

      setRunning(true);
      setRunError(null);

      try {
        const result = await runPhysicalDesign(designId, topModule.trim());
        setLastRun(result);

        if (result.status === "completed") {
          await checkExisting();
        }

        return result;
      } catch (error) {
        setRunError(normalizeApiError(error).message);
        return null;
      } finally {
        setRunning(false);
      }
    },
    [designId, checkExisting],
  );

  return {
    layout,
    loading,
    available: layout !== null,
    checked,
    running,
    runError,
    lastRun,
    run,
  };
}
