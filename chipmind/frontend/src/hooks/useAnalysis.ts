import { useWorkflow } from "@/context/WorkflowContext";

/**
 * Thin accessor over the shared workflow session - analysis is a
 * cross-page concern (Overview, PPA, Chip/Netlist, Critical Path all
 * read the same result), so it's owned by WorkflowContext rather than
 * re-fetched per page.
 */
export function useAnalysis() {
  const { analysis, runAnalysis, selectedDesignId, topModule } = useWorkflow();

  return {
    result: analysis.data,
    loading: analysis.loading,
    error: analysis.error,
    run: runAnalysis,
    canRun: Boolean(selectedDesignId && topModule.trim()),
  };
}
