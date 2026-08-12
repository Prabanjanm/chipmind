import { useMemo } from "react";
import { Cpu, GitCompareArrows } from "lucide-react";
import { Panel } from "@/components/common/Panel";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { PPACard } from "@/components/ppa/PPACard";
import { useWorkflow } from "@/context/WorkflowContext";
import { useOptimizationHistory } from "@/hooks/useOptimizationHistory";

export default function PPAAnalysis() {
  const { selectedDesign, selectedDesignId, analysis } = useWorkflow();
  const ppa = analysis.data?.ppa;

  const { history, loading: historyLoading } = useOptimizationHistory(
    selectedDesignId ? { designId: selectedDesignId } : undefined,
  );

  // The design's own first-ever-measured PPA, from the oldest
  // optimization attempt on record for this exact design_id (history
  // is returned newest-first). This is real, previously-measured data
  // for this design - never a generic fixed number - so it only
  // exists once at least one "Run AI Optimization" has happened.
  const ownBaseline = useMemo(() => {
    if (history.length === 0) return null;
    return history[history.length - 1].baseline_metrics?.summary ?? null;
  }, [history]);

  if (!selectedDesign) {
    return <EmptyState title="No design selected" description="Select a design to view its PPA analysis." />;
  }

  if (analysis.loading) {
    return <LoadingState message="Calculating PPA…" />;
  }

  if (analysis.error) {
    return <ErrorState message={analysis.error} />;
  }

  if (!ppa || ppa.status !== "passed" || !ppa.summary) {
    return (
      <EmptyState
        icon={<Cpu size={26} />}
        title="No PPA data available"
        description={
          ppa?.error ?? 'Run "Analyze Design" from the Overview page to compute Area / Power / Timing.'
        }
      />
    );
  }

  const summary = ppa.summary;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">PPA Analysis</h1>
        <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
          Power, Performance, and Area, compared against this design's own baseline.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <PPACard label="Area" value={summary.area_um2} unit="µm²" accent="cyan" />
        <PPACard label="Timing" value={summary.delay_ns} unit="ns" accent="purple" precision={6} />
        <PPACard label="Power" value={summary.total_power_mw} unit="mW" accent="amber" />
      </div>

      {ppa.bottleneck && (
        <Panel
          title="Current Bottleneck"
          subtitle="The objective AI Optimization will target next"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg font-semibold tracking-wide text-[var(--color-red)] uppercase">
              {ppa.bottleneck}
            </span>
            {ppa.ranking && (
              <span className="text-xs text-[var(--color-text-tertiary)]">
                Ranking: {ppa.ranking.join(" > ")}
              </span>
            )}
          </div>
        </Panel>
      )}

      <Panel
        title="Compared to This Design's Own Baseline"
        subtitle="From this design's earliest recorded optimization attempt — not a generic fixed target"
      >
        {historyLoading ? (
          <div className="text-sm text-[var(--color-text-tertiary)]">Loading baseline…</div>
        ) : !ownBaseline ? (
          <EmptyState
            icon={<GitCompareArrows size={22} />}
            title="No baseline established yet"
            description='Run "AI Optimization" once on this design to set its reference point — after that, this page will show real before/after deltas instead of a generic number.'
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <BaselineComparison
              label="Area"
              unit="µm²"
              baseline={ownBaseline.area_um2}
              current={summary.area_um2}
              precision={3}
            />
            <BaselineComparison
              label="Timing"
              unit="ns"
              baseline={ownBaseline.delay_ns}
              current={summary.delay_ns}
              precision={6}
            />
            <BaselineComparison
              label="Power"
              unit="mW"
              baseline={ownBaseline.total_power_mw}
              current={summary.total_power_mw}
              precision={3}
            />
          </div>
        )}
      </Panel>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Panel title="Power Breakdown">
          <BreakdownRow label="Leakage Power" value={summary.leakage_power_mw} unit="mW" />
          <BreakdownRow label="Dynamic Power" value={summary.dynamic_power_mw} unit="mW" />
          <BreakdownRow label="Total Power" value={summary.total_power_mw} unit="mW" bold />
        </Panel>
        <Panel title="Timing Breakdown">
          <BreakdownRow label="Delay" value={summary.delay_ns} unit="ns" />
          <BreakdownRow label="Logic Depth" value={summary.logic_depth} unit="" />
        </Panel>
      </div>
    </div>
  );
}

function BaselineComparison({
  label,
  unit,
  baseline,
  current,
  precision,
}: {
  label: string;
  unit: string;
  baseline: number;
  current: number;
  precision: number;
}) {
  const deltaPct = baseline !== 0 ? ((current - baseline) / baseline) * 100 : 0;
  const improved = deltaPct < 0;
  const unchanged = Math.abs(deltaPct) < 0.005;

  return (
    <div className="rounded-md border border-[var(--color-border-subtle)] p-3">
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
        {label}
      </div>
      <div className="mono mt-1 text-sm text-[var(--color-text-primary)]">
        {baseline.toFixed(precision)} → {current.toFixed(precision)} {unit}
      </div>
      {!unchanged && (
        <div
          className={`mt-1 text-xs font-medium ${
            improved ? "text-[var(--color-green)]" : "text-[var(--color-amber)]"
          }`}
        >
          {improved ? "▼" : "▲"} {Math.abs(deltaPct).toFixed(1)}% vs its own baseline
        </div>
      )}
      {unchanged && (
        <div className="mt-1 text-xs text-[var(--color-text-tertiary)]">No change from baseline</div>
      )}
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  unit,
  bold,
}: {
  label: string;
  value: number;
  unit: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] py-2 text-sm last:border-0">
      <span className="text-[var(--color-text-tertiary)]">{label}</span>
      <span className={`mono ${bold ? "font-semibold text-[var(--color-text-primary)]" : "text-[var(--color-text-secondary)]"}`}>
        {value.toFixed(3)} {unit}
      </span>
    </div>
  );
}
