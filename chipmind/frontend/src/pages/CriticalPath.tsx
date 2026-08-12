import { useState } from "react";
import { AlertTriangle, ArrowDown } from "lucide-react";
import clsx from "clsx";
import { Panel } from "@/components/common/Panel";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { useWorkflow } from "@/context/WorkflowContext";

export default function CriticalPath() {
  const { selectedDesign, analysis } = useWorkflow();
  const timing = analysis.data?.timing;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (!selectedDesign) {
    return <EmptyState title="No design selected" description="Select a design to inspect its critical path." />;
  }

  if (analysis.loading) {
    return <LoadingState message="Calculating critical path…" />;
  }

  if (analysis.error) {
    return <ErrorState message={analysis.error} />;
  }

  if (!timing || timing.status !== "passed") {
    return (
      <EmptyState
        icon={<AlertTriangle size={26} />}
        title="No timing data available"
        description='Run "Analyze Design" from the Overview page to compute the critical path.'
      />
    );
  }

  const selectedCell = selectedIndex !== null ? timing.critical_path[selectedIndex] : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Critical Path</h1>
        <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
          Worst-case timing path, computed from the Liberty-based static timing estimate.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Worst Delay" value={`${timing.worst_delay.toFixed(6)} ns`} accent="red" />
        <Stat label="Logic Depth" value={String(timing.logic_depth)} accent="cyan" />
        <Stat label="Startpoint" value={timing.startpoint ?? "—"} accent="neutral" mono />
        <Stat label="Endpoint" value={timing.endpoint ?? "—"} accent="neutral" mono />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
        <Panel title="Path">
          <div className="flex flex-col items-center gap-1">
            <PathNode label={timing.startpoint ?? "INPUT"} kind="io" />
            <ArrowDown size={16} className="text-[var(--color-red)]" />

            {timing.critical_path.map((cell, i) => (
              <div key={`${cell.cell}-${i}`} className="flex flex-col items-center gap-1">
                <button onClick={() => setSelectedIndex(i)}>
                  <PathNode label={cell.type} sub={cell.cell} selected={selectedIndex === i} />
                </button>
                <ArrowDown size={16} className="text-[var(--color-red)]" />
              </div>
            ))}

            <PathNode label={timing.endpoint ?? "OUTPUT"} kind="io" />
          </div>
        </Panel>

        <Panel title="Selected Cell">
          {selectedCell ? (
            <div className="flex flex-col gap-3 text-sm">
              <Field label="Cell" value={selectedCell.cell} />
              <Field label="Type" value={selectedCell.type} />
              <div className="mt-2 rounded-md border border-[var(--color-border-subtle)] bg-black/5 p-2.5 text-xs text-[var(--color-text-tertiary)]">
                Per-cell area/delay/power breakdown requires OpenROAD/DEF
                physical data, which is not yet available from the backend.
                Aggregate design-level area, timing, and power are available
                on the PPA Analysis page.
              </div>
            </div>
          ) : (
            <div className="text-sm text-[var(--color-text-tertiary)]">
              Click a cell on the path to inspect it.
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
  mono,
}: {
  label: string;
  value: string;
  accent: "red" | "cyan" | "neutral";
  mono?: boolean;
}) {
  const color =
    accent === "red"
      ? "text-[var(--color-red)]"
      : accent === "cyan"
        ? "text-[var(--color-cyan)]"
        : "text-[var(--color-text-primary)]";
  return (
    <div className="panel p-4">
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
        {label}
      </div>
      <div className={clsx("mt-1 text-lg font-semibold", color, mono && "mono")}>{value}</div>
    </div>
  );
}

function PathNode({
  label,
  sub,
  kind,
  selected,
}: {
  label: string;
  sub?: string;
  kind?: "io";
  selected?: boolean;
}) {
  return (
    <div
      className={clsx(
        "flex min-w-[160px] flex-col items-center rounded-md border px-4 py-2 text-center",
        kind === "io"
          ? "border-[var(--color-cyan)]/50 bg-[var(--color-cyan-soft)] text-[var(--color-cyan)]"
          : selected
            ? "border-[var(--color-green)] bg-[var(--color-green-soft)] text-[var(--color-green)]"
            : "border-[var(--color-red)]/50 bg-[var(--color-red-soft)] text-[var(--color-red)]",
      )}
    >
      <span className="mono text-sm font-semibold">{label}</span>
      {sub && <span className="mono text-[10px] opacity-80">{sub}</span>}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
        {label}
      </div>
      <div className="mono text-sm text-[var(--color-text-primary)]">{value}</div>
    </div>
  );
}
