import { useState } from "react";
import type { ReactNode } from "react";
import { Sparkles, CheckCircle2, XCircle, ShieldCheck, ShieldAlert, ShieldQuestion } from "lucide-react";
import clsx from "clsx";
import { Panel } from "@/components/common/Panel";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { Badge } from "@/components/common/Badge";
import { DesignSelector } from "@/components/dashboard/DesignSelector";
import { PPAComparisonChart } from "@/components/ppa/PPAComparisonChart";
import { RTLDiffViewer } from "@/components/rtl/RTLDiffViewer";
import { useWorkflow } from "@/context/WorkflowContext";
import type { EquivalenceStatus } from "@/types/optimization";

type Tab = "rtl" | "diff" | "hardware";

function EquivalenceIcon({ status }: { status: EquivalenceStatus }) {
  if (status === "equivalent") return <ShieldCheck size={16} className="text-[var(--color-green)]" />;
  if (status === "not_equivalent") return <ShieldAlert size={16} className="text-[var(--color-red)]" />;
  return <ShieldQuestion size={16} className="text-[var(--color-amber)]" />;
}

export default function AIOptimization() {
  const { selectedDesign, analysis, optimization, runOptimization, topModule } = useWorkflow();
  const [tab, setTab] = useState<Tab>("rtl");

  const ppa = analysis.data?.ppa;
  const opt = optimization.data;

  const canOptimize =
    Boolean(selectedDesign) && analysis.data?.status === "completed" && ppa?.status === "passed";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">AI Optimization</h1>
        <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
          Gemini-generated RTL candidate → formal equivalence (eqy) → synthesis + PPA → accept / reject.
        </p>
      </div>

      <DesignSelector compact />

      {!selectedDesign ? (
        <EmptyState title="No design selected" description="Select a design and run analysis before optimizing." />
      ) : !canOptimize ? (
        <EmptyState
          title="Run analysis first"
          description={`Analyze "${selectedDesign.name}" with top module "${topModule || "?"}" before requesting an AI optimization candidate.`}
        />
      ) : (
        <>
          <Panel title="Baseline">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Metric label="Area" value={`${ppa!.summary!.area_um2.toFixed(3)} µm²`} />
              <Metric label="Timing" value={`${ppa!.summary!.delay_ns.toFixed(6)} ns`} />
              <Metric label="Power" value={`${ppa!.summary!.total_power_mw.toFixed(3)} mW`} />
              <Metric
                label="Bottleneck"
                value={<span className="uppercase text-[var(--color-red)]">{ppa!.bottleneck}</span>}
              />
            </div>
          </Panel>

          <div className="flex justify-center">
            <button
              onClick={() => runOptimization()}
              disabled={optimization.loading}
              className="flex items-center gap-2 rounded-md bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-cyan)] px-5 py-2.5 text-sm font-semibold text-[#0a0a10] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles size={16} />
              {optimization.loading ? "Generating candidate…" : "Run AI Optimization"}
            </button>
          </div>

          {optimization.loading && (
            <LoadingState message="Generating AI optimization (Gemini → eqy → synthesis → PPA)… may retry up to 10 candidates before giving up" />
          )}
          {optimization.error && <ErrorState message={optimization.error} />}

          {opt && (
            <>
              <div
                className={clsx(
                  "flex items-center gap-3 rounded-lg border px-4 py-3",
                  opt.decision === "accepted"
                    ? "border-[var(--color-green)]/40 bg-[var(--color-green-soft)]"
                    : "border-[var(--color-red)]/40 bg-[var(--color-red-soft)]",
                )}
              >
                {opt.decision === "accepted" ? (
                  <CheckCircle2 size={20} className="text-[var(--color-green)]" />
                ) : (
                  <XCircle size={20} className="text-[var(--color-red)]" />
                )}
                <div>
                  <div
                    className={clsx(
                      "text-sm font-semibold",
                      opt.decision === "accepted" ? "text-[var(--color-green)]" : "text-[var(--color-red)]",
                    )}
                  >
                    {opt.decision === "accepted" ? "Optimization Accepted" : "Optimization Rejected"}
                  </div>
                  <div className="text-xs text-[var(--color-text-secondary)]">{opt.reason}</div>
                  {opt.max_iterations > 1 && (
                    <div className="mt-1 text-[11px] text-[var(--color-text-tertiary)]">
                      {opt.decision === "accepted"
                        ? `Accepted on attempt ${opt.iteration} of ${opt.max_iterations}`
                        : `Rejected after ${opt.iteration} of ${opt.max_iterations} attempts`}
                    </div>
                  )}
                </div>
              </div>

              {opt.equivalence_check && (
                <Panel title="Formal Equivalence Check (eqy)">
                  <div className="flex items-start gap-3">
                    <EquivalenceIcon status={opt.equivalence_check.status} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={
                            opt.equivalence_check.status === "equivalent"
                              ? "green"
                              : opt.equivalence_check.status === "not_equivalent"
                                ? "red"
                                : "amber"
                          }
                        >
                          {opt.equivalence_check.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
                        {opt.equivalence_check.reason}
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-3 text-xs text-[var(--color-text-tertiary)]">
                        <span>Baseline design: <span className="mono">{opt.equivalence_check.baseline_design_id}</span></span>
                        <span>
                          Candidate design:{" "}
                          <span className="mono">{opt.equivalence_check.candidate_design_id ?? "—"}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Panel>
              )}

              {opt.baseline_metrics?.summary && (
                <Panel title="PPA Comparison">
                  <PPAComparisonChart
                    metrics={[
                      {
                        label: "Area",
                        unit: "µm²",
                        baseline: opt.baseline_metrics.summary.area_um2,
                        optimized: opt.candidate_metrics?.summary?.area_um2 ?? null,
                      },
                      {
                        label: "Timing",
                        unit: "ns",
                        baseline: opt.baseline_metrics.summary.delay_ns,
                        optimized: opt.candidate_metrics?.summary?.delay_ns ?? null,
                      },
                      {
                        label: "Power",
                        unit: "mW",
                        baseline: opt.baseline_metrics.summary.total_power_mw,
                        optimized: opt.candidate_metrics?.summary?.total_power_mw ?? null,
                      },
                    ]}
                  />
                </Panel>
              )}

              {opt.candidate_rtl && (
                <Panel
                  title="Candidate RTL"
                  action={
                    <div className="flex gap-1 rounded-md bg-black/5 p-0.5">
                      {(["rtl", "diff", "hardware"] as Tab[]).map((t) => (
                        <button
                          key={t}
                          onClick={() => setTab(t)}
                          className={clsx(
                            "rounded px-2.5 py-1 text-xs font-medium capitalize",
                            tab === t
                              ? "bg-[var(--color-cyan-soft)] text-[var(--color-cyan)]"
                              : "text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]",
                          )}
                        >
                          {t === "rtl" ? "View RTL" : t === "diff" ? "View Diff" : "Hardware Changes"}
                        </button>
                      ))}
                    </div>
                  }
                >
                  {tab === "rtl" && (
                    <pre className="mono max-h-[520px] overflow-auto rounded-md bg-[var(--color-bg-inset)] p-3 text-[12.5px] text-[var(--color-text-secondary)]">
                      {opt.candidate_rtl}
                    </pre>
                  )}
                  {tab === "diff" && (
                    <RTLDiffViewer baseline={opt.baseline_rtl} candidate={opt.candidate_rtl} />
                  )}
                  {tab === "hardware" && (
                    <div className="rounded-md border border-[var(--color-border-subtle)] bg-black/5 p-4 text-sm text-[var(--color-text-secondary)]">
                      RTL changed successfully. Exact physical cell diff unavailable — the
                      backend does not yet correlate baseline and candidate cells
                      one-to-one (no OpenROAD/DEF placement data to compare).
                    </div>
                  )}
                </Panel>
              )}

              {opt.candidate_validation && (
                <Panel title="Candidate Validation (Verilator)">
                  <Badge tone={opt.candidate_validation.status === "passed" ? "green" : "red"}>
                    {opt.candidate_validation.status}
                  </Badge>
                </Panel>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
        {label}
      </div>
      <div className="mono mt-0.5 text-base font-semibold text-[var(--color-text-primary)]">
        {value}
      </div>
    </div>
  );
}
