import { useWorkflow } from "@/context/WorkflowContext";

export function useOptimization() {
  const {
    optimization,
    runOptimization,
    clearOptimization,
    selectedDesignId,
    topModule,
    analysis,
  } = useWorkflow();

  return {
    result: optimization.data,
    loading: optimization.loading,
    error: optimization.error,
    run: runOptimization,
    clear: clearOptimization,
    canRun: Boolean(
      selectedDesignId && topModule.trim() && analysis.data?.status === "completed",
    ),
  };
}
