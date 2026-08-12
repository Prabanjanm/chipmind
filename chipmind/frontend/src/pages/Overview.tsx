import { useMemo } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Cpu, Layers, GitCommitHorizontal, Sparkles } from "lucide-react";
import { DesignSelector } from "@/components/dashboard/DesignSelector";
import { Panel } from "@/components/common/Panel";
import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { ErrorState } from "@/components/common/ErrorState";
import { PPACard } from "@/components/ppa/PPACard";
import { PPAComparisonChart } from "@/components/ppa/PPAComparisonChart";
import { useWorkflow } from "@/context/WorkflowContext";

export default function Overview() {
  const { selectedDesign, analysis, optimization } = useWorkflow();
  const ppa = analysis.data?.ppa;
  const synthesis = analysis.data?.synthesis;
  const timing = analysis.data?.timing;

  const comparisonMetrics = useMemo(() => {
    const baseline = optimization.data?.baseline_metrics?.summary;
    const optimized = optimization.data?.candidate_metrics?.summary;
    if (!baseline) return null;
    return [
      {
        label: "Area",
        unit: "µm²",
        baseline: baseline.area_um2,
        optimized: optimized?.area_um2 ?? null,
      },
      {
        label: "Timing",
        unit: "ns",
        baseline: baseline.delay_ns,
        optimized: optimized?.delay_ns ?? null,
      },
      {
        label: "Power",
        unit: "mW",
        baseline: baseline.total_power_mw,
        optimized: optimized?.total_power_mw ?? null,
      },
    ];
  }, [optimization.data]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Overview
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
          RTL → Validation → Synthesis → Mapping → PPA → AI Optimization
        </p>
      </div>

      <DesignSelector />

      {!selectedDesign ? (
        <EmptyState
          icon={<Layers size={28} />}
          title="No design uploaded"
          description="Upload an RTL design to begin the ChipMind analysis pipeline."
          action={
            <Link
              to="/upload"
              className="mt-1 rounded-md bg-[var(--color-cyan)] px-4 py-2 text-sm font-medium text-[#04222a] hover:opacity-90"
            >
              Upload RTL
            </Link>
          }
        />
      ) : (
        <>
          <Panel title="Current Design">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <Field label="Design Name" value={selectedDesign.name} />
              <Field label="Language" value={selectedDesign.language} />
              <Field label="Technology" value="Nangate45 (typical)" />
              <Field
                label="RTL Status"
                value={
                  <Badge tone="cyan">{selectedDesign.status}</Badge>
                }
              />
              <Field
                label="Analysis Status"
                value={
                  analysis.loading ? (
                    <Badge tone="cyan">running…</Badge>
                  ) : analysis.data ? (
                    <Badge tone={analysis.data.status === "completed" ? "green" : "red"}>
                      {analysis.data.status}
                    </Badge>
                  ) : (
                    <Badge>not run</Badge>
                  )
                }
              />
            </div>
          </Panel>

          {analysis.loading && <LoadingState message="Running RTL validation and synthesis…" />}
          {analysis.error && <ErrorState message={analysis.error} />}

          {!analysis.loading && !analysis.data && !analysis.error && (
            <EmptyState
              title="No analysis yet"
              description='Click "Analyze Design" above to run Verilator validation, Yosys synthesis, timing and power estimation.'
            />
          )}

          {ppa?.status === "passed" && ppa.summary && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <PPACard label="Area" value={ppa.summary.area_um2} unit="µm²" accent="cyan" />
                <PPACard
                  label="Timing"
                  value={ppa.summary.delay_ns}
                  unit="ns"
                  accent="purple"
                  precision={6}
                />
                <PPACard label="Power" value={ppa.summary.total_power_mw} unit="mW" accent="amber" />
              </div>

              <Panel title="Current Bottleneck">
                <div className="flex items-center gap-3">
                  <Cpu size={18} className="text-[var(--color-red)]" />
                  <span className="text-lg font-semibold tracking-wide text-[var(--color-red)] uppercase">
                    {ppa.bottleneck}
                  </span>
                  <span className="text-xs text-[var(--color-text-tertiary)]">
                    ranking: {ppa.ranking?.join(" > ")}
                  </span>
                </div>
              </Panel>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <StatTile
                  icon={<Layers size={15} />}
                  label="Cell Count"
                  value={synthesis?.metrics.cells ?? "—"}
                />
                <StatTile
                  icon={<GitCommitHorizontal size={15} />}
                  label="Wire Count"
                  value={synthesis?.metrics.wires ?? "—"}
                />
                <StatTile
                  icon={<Layers size={15} />}
                  label="Module Count"
                  value={1}
                />
                <StatTile
                  icon={<GitCommitHorizontal size={15} />}
                  label="Logic Depth"
                  value={timing?.logic_depth ?? "—"}
                />
              </div>
            </>
          )}

          {ppa?.status === "failed" && (
            <ErrorState title="PPA analysis unavailable" message={ppa.error ?? "PPA could not be computed for this design."} />
          )}

          <Panel
            title="Baseline vs Optimized PPA"
            subtitle="Populated after running AI Optimization"
            action={
              <Link
                to="/optimize"
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-purple)] hover:underline"
              >
                <Sparkles size={13} />
                Run AI Optimization
              </Link>
            }
          >
            {comparisonMetrics ? (
              <PPAComparisonChart metrics={comparisonMetrics} />
            ) : (
              <EmptyState
                title="No optimized design"
                description="Run AI Optimization to generate a candidate and compare it against the baseline."
              />
            )}
          </Panel>
        </>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
        {label}
      </div>
      <div className="mt-0.5 text-sm text-[var(--color-text-primary)]">{value}</div>
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="panel flex items-center gap-3 p-3.5">
      <div className="rounded-md bg-black/5 p-2 text-[var(--color-cyan)]">{icon}</div>
      <div>
        <div className="mono text-base font-semibold text-[var(--color-text-primary)]">
          {value}
        </div>
        <div className="text-[11px] text-[var(--color-text-tertiary)]">{label}</div>
      </div>
    </div>
  );
}
