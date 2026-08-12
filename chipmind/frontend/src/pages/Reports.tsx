import type { ReactNode } from "react";
import { Download } from "lucide-react";
import { Panel } from "@/components/common/Panel";
import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { useWorkflow } from "@/context/WorkflowContext";

export default function Reports() {
  const { selectedDesign, analysis, optimization, topModule } = useWorkflow();

  function exportReport() {
    const report = {
      generated_at: new Date().toISOString(),
      design: selectedDesign,
      top_module: topModule,
      analysis: analysis.data,
      optimization: optimization.data,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chipmind-report-${selectedDesign?.id ?? "design"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!selectedDesign) {
    return <EmptyState title="No design selected" description="Select a design to generate a report." />;
  }

  const ppa = analysis.data?.ppa;
  const synthesis = analysis.data?.synthesis;
  const validation = analysis.data?.validation;
  const timing = analysis.data?.timing;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Reports</h1>
          <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
            Full design + PPA + optimization report for {selectedDesign.name}.
          </p>
        </div>
        <button
          onClick={exportReport}
          className="flex items-center gap-2 rounded-md border border-[var(--color-cyan)]/40 px-3 py-1.5 text-sm font-medium text-[var(--color-cyan)] hover:bg-[var(--color-cyan-soft)]"
        >
          <Download size={14} />
          Export Report
        </button>
      </div>

      <Panel title="Design Summary">
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <Row label="Design" value={selectedDesign.name} />
          <Row label="Language" value={selectedDesign.language} />
          <Row label="Version" value={`v${selectedDesign.version}`} />
          <Row label="Top Module" value={topModule || "—"} />
        </div>
      </Panel>

      <Panel title="RTL Validation">
        {validation ? (
          <Badge tone={validation.status === "passed" ? "green" : "red"}>{validation.status}</Badge>
        ) : (
          <NotRun />
        )}
      </Panel>

      <Panel title="Synthesis">
        {synthesis ? (
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <Row label="Status" value={<Badge tone={synthesis.status === "passed" ? "green" : "red"}>{synthesis.status}</Badge>} />
            <Row label="Cells" value={String(synthesis.metrics.cells)} />
            <Row label="Wires" value={String(synthesis.metrics.wires)} />
            <Row label="Ports" value={String(synthesis.metrics.ports)} />
          </div>
        ) : (
          <NotRun />
        )}
      </Panel>

      <Panel title="Technology Mapping">
        {synthesis ? (
          <div className="flex flex-wrap gap-2">
            {Object.entries(synthesis.metrics.cell_types).map(([type, count]) => (
              <Badge key={type}>{type}: {count}</Badge>
            ))}
          </div>
        ) : (
          <NotRun />
        )}
      </Panel>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Panel title="Area">
          {ppa?.summary ? <Row label="Area" value={`${ppa.summary.area_um2.toFixed(3)} µm²`} /> : <NotRun />}
        </Panel>
        <Panel title="Timing">
          {ppa?.summary ? (
            <>
              <Row label="Delay" value={`${ppa.summary.delay_ns.toFixed(6)} ns`} />
              <Row label="Logic Depth" value={String(timing?.logic_depth ?? "—")} />
            </>
          ) : (
            <NotRun />
          )}
        </Panel>
        <Panel title="Power">
          {ppa?.summary ? <Row label="Total Power" value={`${ppa.summary.total_power_mw.toFixed(3)} mW`} /> : <NotRun />}
        </Panel>
      </div>

      <Panel title="PPA">
        {ppa?.status === "passed" ? (
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <Row label="Bottleneck" value={<span className="uppercase text-[var(--color-red)]">{ppa.bottleneck}</span>} />
            <Row label="Area Utilization" value={`${(ppa.utilization!.area * 100).toFixed(1)}%`} />
            <Row label="Timing Utilization" value={`${(ppa.utilization!.timing * 100).toFixed(1)}%`} />
            <Row label="Power Utilization" value={`${(ppa.utilization!.power * 100).toFixed(1)}%`} />
          </div>
        ) : (
          <NotRun />
        )}
      </Panel>

      <Panel title="AI Optimization">
        {optimization.data ? (
          <div className="flex flex-col gap-3 text-sm">
            <Row
              label="Decision"
              value={
                <Badge tone={optimization.data.decision === "accepted" ? "green" : "red"}>
                  {optimization.data.decision}
                </Badge>
              }
            />
            <Row label="Reason" value={optimization.data.reason} />
            {optimization.data.equivalence_check && (
              <Row
                label="Equivalence"
                value={
                  <Badge
                    tone={optimization.data.equivalence_check.status === "equivalent" ? "green" : "red"}
                  >
                    {optimization.data.equivalence_check.status}
                  </Badge>
                }
              />
            )}
          </div>
        ) : (
          <NotRun label='Run AI Optimization to generate a candidate.' />
        )}
      </Panel>

      <Panel title="Before / After Comparison">
        {optimization.data?.baseline_metrics?.summary ? (
          <div className="grid grid-cols-3 gap-4 text-sm">
            {(["area_um2", "delay_ns", "total_power_mw"] as const).map((key) => (
              <div key={key}>
                <div className="text-[10px] uppercase text-[var(--color-text-tertiary)]">{key}</div>
                <div className="mono text-[var(--color-text-primary)]">
                  {optimization.data!.baseline_metrics!.summary![key].toFixed(3)} →{" "}
                  {optimization.data!.candidate_metrics?.summary
                    ? optimization.data!.candidate_metrics!.summary![key].toFixed(3)
                    : "—"}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <NotRun />
        )}
      </Panel>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">{label}</div>
      <div className="mono mt-0.5 text-[var(--color-text-primary)]">{value}</div>
    </div>
  );
}

function NotRun({ label = "Not run yet." }: { label?: string }) {
  return <div className="text-sm text-[var(--color-text-tertiary)]">{label}</div>;
}
