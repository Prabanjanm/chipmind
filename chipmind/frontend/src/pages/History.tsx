import { useState } from "react";
import { ChevronDown, ChevronRight, History as HistoryIcon } from "lucide-react";
import clsx from "clsx";
import { Panel } from "@/components/common/Panel";
import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { RTLDiffViewer } from "@/components/rtl/RTLDiffViewer";
import { useOptimizationHistory } from "@/hooks/useOptimizationHistory";
import { useWorkflow } from "@/context/WorkflowContext";

export default function History() {
  const { selectedDesignId } = useWorkflow();
  const [scopeToDesign, setScopeToDesign] = useState(true);
  const { history, loading, error, refetch } = useOptimizationHistory(
    scopeToDesign && selectedDesignId ? { designId: selectedDesignId } : undefined,
  );
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
            Optimization History
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
            Every AI optimization attempt, accepted or rejected.
          </p>
        </div>
        {selectedDesignId && (
          <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
            <input
              type="checkbox"
              checked={scopeToDesign}
              onChange={(e) => setScopeToDesign(e.target.checked)}
            />
            Current design only
          </label>
        )}
      </div>

      {error && <ErrorState message={error} onRetry={refetch} />}
      {loading && <LoadingState message="Loading optimization history…" />}

      {!loading && !error && history.length === 0 && (
        <EmptyState
          icon={<HistoryIcon size={26} />}
          title="No optimization attempts yet"
          description="Run AI Optimization on a design to see its history here."
        />
      )}

      {!loading && history.length > 0 && (
        <div className="flex flex-col gap-3">
          {history.map((item, i) => {
            const position = history.length - i;
            const isOpen = expanded === item.id;
            const baseline = item.baseline_metrics?.summary;
            const candidate = item.candidate_metrics?.summary;

            return (
              <Panel key={item.id} noPadding>
                <button
                  onClick={() => setExpanded(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    <div>
                      <div className="text-sm font-medium text-[var(--color-text-primary)]">
                        Run {position} · {item.top_module}
                        {item.max_iterations > 1 && (
                          <span className="ml-2 text-[11px] font-normal text-[var(--color-text-tertiary)]">
                            attempt {item.iteration}/{item.max_iterations}
                          </span>
                        )}
                      </div>
                      <div className="mono text-[11px] text-[var(--color-text-tertiary)]">
                        {new Date(item.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {baseline && candidate && (
                      <span className="mono hidden text-xs text-[var(--color-text-tertiary)] sm:inline">
                        {baseline.area_um2.toFixed(1)}µm² → {candidate.area_um2.toFixed(1)}µm²
                      </span>
                    )}
                    <Badge tone={item.decision === "accepted" ? "green" : "red"}>
                      {item.decision}
                    </Badge>
                  </div>
                </button>

                {isOpen && (
                  <div
                    className={clsx(
                      "flex flex-col gap-4 border-t border-[var(--color-border-subtle)] px-4 py-4",
                    )}
                  >
                    <div className="text-sm text-[var(--color-text-secondary)]">{item.reason}</div>

                    {item.equivalence_check && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[var(--color-text-tertiary)]">Equivalence:</span>
                        <Badge
                          tone={item.equivalence_check.status === "equivalent" ? "green" : "red"}
                        >
                          {item.equivalence_check.status}
                        </Badge>
                        <span className="text-[var(--color-text-tertiary)]">
                          {item.equivalence_check.reason}
                        </span>
                      </div>
                    )}

                    {baseline && (
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <MetricPair label="Area" unit="µm²" baseline={baseline.area_um2} candidate={candidate?.area_um2} />
                        <MetricPair label="Timing" unit="ns" baseline={baseline.delay_ns} candidate={candidate?.delay_ns} />
                        <MetricPair
                          label="Power"
                          unit="mW"
                          baseline={baseline.total_power_mw}
                          candidate={candidate?.total_power_mw}
                        />
                      </div>
                    )}

                    {item.candidate_rtl && (
                      <div>
                        <div className="mb-2 text-xs font-medium text-[var(--color-text-tertiary)]">
                          Baseline vs Candidate RTL
                        </div>
                        <RTLDiffViewer baseline={item.baseline_rtl} candidate={item.candidate_rtl} />
                      </div>
                    )}
                  </div>
                )}
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MetricPair({
  label,
  unit,
  baseline,
  candidate,
}: {
  label: string;
  unit: string;
  baseline: number;
  candidate?: number;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase text-[var(--color-text-tertiary)]">{label}</div>
      <div className="mono text-[var(--color-text-primary)]">
        {baseline.toFixed(3)} {unit}
        {candidate !== undefined && <> → {candidate.toFixed(3)} {unit}</>}
      </div>
    </div>
  );
}
