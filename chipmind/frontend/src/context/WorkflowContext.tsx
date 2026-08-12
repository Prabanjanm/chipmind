import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Design } from "@/types/design";
import type { AnalysisResponse } from "@/types/analysis";
import type { OptimizationResult } from "@/types/optimization";
import { analyzeDesign } from "@/api/analysis";
import { optimizeDesign } from "@/api/optimization";
import { detectTopModule, getDesign } from "@/api/designs";
import { normalizeApiError } from "@/api/client";

const STORAGE_KEY = "chipmind.workflow.v1";

type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

const idle = <T,>(): AsyncState<T> => ({ data: null, loading: false, error: null });

export type WorkflowStage =
  | "rtl"
  | "synthesis"
  | "mapping"
  | "analysis"
  | "optimization"
  | "results";

export interface WorkflowStageStatus {
  stage: WorkflowStage;
  label: string;
  status: "pending" | "in_progress" | "completed" | "error";
}

interface WorkflowContextValue {
  selectedProjectId: string | null;
  selectedDesignId: string | null;
  selectedDesign: Design | null;
  topModule: string;
  topModuleCandidates: string[];
  detectingTopModule: boolean;

  analysis: AsyncState<AnalysisResponse>;
  optimization: AsyncState<OptimizationResult>;

  setSelectedProjectId: (id: string | null) => void;
  selectDesign: (design: Design | null) => void;
  setTopModule: (topModule: string) => void;

  runAnalysis: () => Promise<AnalysisResponse | null>;
  runOptimization: () => Promise<OptimizationResult | null>;
  clearOptimization: () => void;

  stages: WorkflowStageStatus[];
}

const WorkflowContext = createContext<WorkflowContextValue | null>(null);

interface PersistedState {
  selectedProjectId: string | null;
  selectedDesignId: string | null;
  topModule: string;
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw) as PersistedState;
    return {
      selectedProjectId: parsed.selectedProjectId ?? null,
      selectedDesignId: parsed.selectedDesignId ?? null,
      topModule: parsed.topModule ?? "",
    };
  } catch {
    return { selectedProjectId: null, selectedDesignId: null, topModule: "" };
  }
}

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const persisted = useMemo(loadPersisted, []);

  const [selectedProjectId, setSelectedProjectIdState] = useState<string | null>(
    persisted.selectedProjectId,
  );
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [selectedDesignId, setSelectedDesignId] = useState<string | null>(
    persisted.selectedDesignId,
  );
  const [topModule, setTopModuleState] = useState(persisted.topModule);
  const [topModuleCandidates, setTopModuleCandidates] = useState<string[]>([]);
  const [detectingTopModule, setDetectingTopModule] = useState(false);

  const [analysis, setAnalysis] = useState<AsyncState<AnalysisResponse>>(idle());
  const [optimization, setOptimization] = useState<AsyncState<OptimizationResult>>(
    idle(),
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ selectedProjectId, selectedDesignId, topModule }),
    );
  }, [selectedProjectId, selectedDesignId, topModule]);

  // Rehydrate the design object on first load if we only have an id.
  useEffect(() => {
    if (selectedDesignId && !selectedDesign) {
      getDesign(selectedDesignId)
        .then((design) => setSelectedDesign(design))
        .catch(() => {
          setSelectedDesignId(null);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDesignId]);

  const setSelectedProjectId = useCallback((id: string | null) => {
    setSelectedProjectIdState(id);
    setSelectedDesignId(null);
    setSelectedDesign(null);
    setAnalysis(idle());
    setOptimization(idle());
  }, []);

  const selectDesign = useCallback((design: Design | null) => {
    setSelectedDesign(design);
    setSelectedDesignId(design?.id ?? null);
    setAnalysis(idle());
    setOptimization(idle());
    setTopModuleCandidates([]);

    // Never leave a previous design's top module in place - a
    // mismatched top module fails Verilator/Yosys outright with a
    // confusing error (this has bitten real usage more than once).
    // Clear immediately, then ask the backend to actually scan the
    // RTL for module declarations (same principle as Yosys's own
    // `hierarchy -auto-top`: whichever module is never instantiated
    // by another one) rather than guessing from the design's display
    // name, which need not be a valid - or the right - identifier.
    setTopModuleState("");

    if (!design) return;

    setDetectingTopModule(true);

    detectTopModule(design.id)
      .then(({ modules, suggested_top }) => {
        setTopModuleCandidates(modules);
        if (suggested_top) setTopModuleState(suggested_top);
      })
      .catch(() => {
        // Detection failing is not fatal - the user can still type
        // the top module manually.
      })
      .finally(() => setDetectingTopModule(false));
  }, []);

  const setTopModule = useCallback((value: string) => {
    setTopModuleState(value);
  }, []);

  const runAnalysis = useCallback(async () => {
    if (!selectedDesignId || !topModule.trim()) return null;

    setAnalysis({ data: null, loading: true, error: null });
    setOptimization(idle());

    try {
      const result = await analyzeDesign(selectedDesignId, topModule.trim());
      setAnalysis({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      setAnalysis({
        data: null,
        loading: false,
        error: normalizeApiError(error).message,
      });
      return null;
    }
  }, [selectedDesignId, topModule]);

  const runOptimization = useCallback(async () => {
    if (!selectedDesignId || !topModule.trim()) return null;

    setOptimization({ data: null, loading: true, error: null });

    try {
      const result = await optimizeDesign(selectedDesignId, topModule.trim());
      setOptimization({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      setOptimization({
        data: null,
        loading: false,
        error: normalizeApiError(error).message,
      });
      return null;
    }
  }, [selectedDesignId, topModule]);

  const clearOptimization = useCallback(() => setOptimization(idle()), []);

  const stages = useMemo<WorkflowStageStatus[]>(() => {
    const rtlDone = Boolean(selectedDesignId);
    const analysisDone = analysis.data?.status === "completed";
    const analysisFailed = analysis.data?.status === "failed" || Boolean(analysis.error);
    const synthesisDone = analysis.data?.synthesis?.status === "passed";
    const mappingDone = synthesisDone;
    const optDone = optimization.data !== null;
    const optFailed = Boolean(optimization.error);
    const accepted = optimization.data?.decision === "accepted";

    const stageStatus = (
      done: boolean,
      failed: boolean,
      inProgress: boolean,
    ): WorkflowStageStatus["status"] => {
      if (failed) return "error";
      if (inProgress) return "in_progress";
      if (done) return "completed";
      return "pending";
    };

    return [
      {
        stage: "rtl",
        label: "RTL Code",
        status: stageStatus(rtlDone, false, false),
      },
      {
        stage: "synthesis",
        label: "Synthesis",
        status: stageStatus(synthesisDone, analysisFailed, analysis.loading),
      },
      {
        stage: "mapping",
        label: "Mapping",
        status: stageStatus(mappingDone, analysisFailed, analysis.loading),
      },
      {
        stage: "analysis",
        label: "Analysis",
        status: stageStatus(analysisDone, analysisFailed, analysis.loading),
      },
      {
        stage: "optimization",
        label: "AI Optimization",
        status: stageStatus(optDone, optFailed, optimization.loading),
      },
      {
        stage: "results",
        label: "Results",
        status: stageStatus(accepted, optFailed && optDone, false),
      },
    ];
  }, [selectedDesignId, analysis, optimization]);

  const value: WorkflowContextValue = {
    selectedProjectId,
    selectedDesignId,
    selectedDesign,
    topModule,
    topModuleCandidates,
    detectingTopModule,
    analysis,
    optimization,
    setSelectedProjectId,
    selectDesign,
    setTopModule,
    runAnalysis,
    runOptimization,
    clearOptimization,
    stages,
  };

  return (
    <WorkflowContext.Provider value={value}>{children}</WorkflowContext.Provider>
  );
}

export function useWorkflow(): WorkflowContextValue {
  const ctx = useContext(WorkflowContext);
  if (!ctx) throw new Error("useWorkflow must be used within WorkflowProvider");
  return ctx;
}
