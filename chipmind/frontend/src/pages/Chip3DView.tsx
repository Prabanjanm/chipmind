import { useState } from "react";
import type { ReactNode } from "react";
import { Box, Cpu, Loader2 } from "lucide-react";
import { Panel } from "@/components/common/Panel";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Badge } from "@/components/common/Badge";
import { LoadingState } from "@/components/common/LoadingState";
import { PhysicalScene } from "@/three/scene/PhysicalScene";
import { useWorkflow } from "@/context/WorkflowContext";
import { usePhysicalLayout } from "@/hooks/usePhysicalLayout";

export default function Chip3DView() {
  const { selectedDesign, selectedDesignId, topModule } = useWorkflow();
  const { layout, loading, available, running, runError, lastRun, run } =
    usePhysicalLayout(selectedDesignId);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedCell = layout?.cells.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">3D Chip View</h1>
          <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
            Physical layout, rendered from real place-and-route (DEF) data.{" "}
            <span className="text-[var(--color-amber)]">Physical placement, not logical connectivity.</span>
          </p>
        </div>
        {selectedDesign && (
          <button
            onClick={() => run(topModule)}
            disabled={!topModule.trim() || running}
            className="flex shrink-0 items-center gap-2 rounded-md bg-[var(--color-cyan)] px-4 py-2 text-sm font-medium text-[#04222a] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {running ? <Loader2 size={15} className="animate-spin" /> : <Cpu size={15} />}
            {running ? "Running OpenROAD…" : "Run Physical Design"}
          </button>
        )}
      </div>

      {!selectedDesign ? (
        <EmptyState title="No design selected" description="Select a design to view its physical layout." />
      ) : running ? (
        <LoadingState message="Running RTL → Yosys/ABC → OpenROAD (floorplan → placement → routing) → DEF… this can take several minutes." />
      ) : runError ? (
        <ErrorState title="Physical design failed" message={runError} onRetry={() => run(topModule)} />
      ) : loading ? (
        <LoadingState message="Checking for physical layout data…" />
      ) : !available ? (
        <EmptyState
          icon={<Box size={28} />}
          title="Physical Layout Not Available"
          description='Run physical design (Yosys → OpenROAD → DEF) to generate placement data for this design. ChipMind does not fabricate cell coordinates — this view renders only real DEF-derived placement. Click "Run Physical Design" above.'
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
          <PhysicalScene layout={layout!} selectedId={selectedId} onSelect={setSelectedId} />

          <div className="flex flex-col gap-4">
            {lastRun && (
              <Panel title="Last Physical Design Run">
                <div className="flex flex-col gap-2 text-xs">
                  <Field label="OpenROAD" value={lastRun.openroad_version ?? "unknown"} />
                  <Field label="Cells" value={String(lastRun.cell_count ?? "—")} />
                  <Field label="Nets" value={String(lastRun.net_count ?? "—")} />
                  <Field
                    label="Placement"
                    value={
                      <Badge tone={lastRun.placement_status === "completed" ? "green" : "red"}>
                        {lastRun.placement_status ?? "unknown"}
                      </Badge>
                    }
                  />
                  <Field
                    label="Routing"
                    value={
                      <Badge
                        tone={
                          lastRun.routing_status === "completed"
                            ? "green"
                            : lastRun.routing_status === "not_attempted"
                              ? "neutral"
                              : "amber"
                        }
                      >
                        {lastRun.routing_status ?? "unknown"}
                      </Badge>
                    }
                  />
                </div>
              </Panel>
            )}

            <Panel title="Selected Cell">
              {selectedCell ? (
                <div className="flex flex-col gap-3 text-sm">
                  <Field label="Cell ID" value={selectedCell.id} />
                  <Field label="Cell Type" value={selectedCell.type} />
                  <Field label="Area" value={`${selectedCell.area.toFixed(3)} µm²`} />
                  <Field label="Delay" value={selectedCell.delay !== undefined ? `${selectedCell.delay.toFixed(3)} ns` : "—"} />
                  <Field label="Power" value={selectedCell.power !== undefined ? `${selectedCell.power.toFixed(3)} mW` : "—"} />
                  <Field label="Orientation" value={selectedCell.orientation ?? "—"} />
                  <Field label="Fan-in" value={String(selectedCell.fan_in ?? "—")} />
                  <Field label="Fan-out" value={String(selectedCell.fan_out ?? "—")} />
                  <Field label="Module" value={selectedCell.module} />
                  <div>
                    <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                      Critical Path
                    </div>
                    <Badge tone={selectedCell.critical ? "red" : "neutral"}>
                      {selectedCell.critical ? "YES" : "NO"}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                      AI Modified
                    </div>
                    <Badge tone={selectedCell.ai_modified ? "blue" : "neutral"}>
                      {selectedCell.ai_modified ? "YES" : "NO"}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-[var(--color-text-tertiary)]">
                  Click a cell in the 3D view to inspect it.
                </div>
              )}
            </Panel>
          </div>
        </div>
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
      <div className="mono text-sm text-[var(--color-text-primary)]">{value}</div>
    </div>
  );
}
