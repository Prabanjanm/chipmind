import { Check, X, Loader2, Circle } from "lucide-react";
import clsx from "clsx";
import { useWorkflow } from "@/context/WorkflowContext";
import type { WorkflowStageStatus } from "@/context/WorkflowContext";

function StageIcon({ status }: { status: WorkflowStageStatus["status"] }) {
  if (status === "completed")
    return <Check size={12} className="text-[var(--color-green)]" />;
  if (status === "error")
    return <X size={12} className="text-[var(--color-red)]" />;
  if (status === "in_progress")
    return (
      <Loader2 size={12} className="animate-spin text-[var(--color-cyan)]" />
    );
  return <Circle size={8} className="text-[var(--color-text-tertiary)]" />;
}

function stageColor(status: WorkflowStageStatus["status"]) {
  switch (status) {
    case "completed":
      return "text-[var(--color-green)] border-[var(--color-green)]/40 bg-[var(--color-green-soft)]";
    case "error":
      return "text-[var(--color-red)] border-[var(--color-red)]/40 bg-[var(--color-red-soft)]";
    case "in_progress":
      return "text-[var(--color-cyan)] border-[var(--color-cyan)]/40 bg-[var(--color-cyan-soft)]";
    default:
      return "text-[var(--color-text-tertiary)] border-[var(--color-border-default)] bg-transparent";
  }
}

export function WorkflowBar() {
  const { stages, selectedDesign } = useWorkflow();

  return (
    <div className="flex h-11 shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-void)] px-4">
      {!selectedDesign ? (
        <span className="text-xs text-[var(--color-text-tertiary)]">
          No design selected — upload or select a design to start the workflow.
        </span>
      ) : (
        stages.map((s, i) => (
          <div key={s.stage} className="flex items-center">
            <div
              className={clsx(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap",
                stageColor(s.status),
              )}
            >
              <StageIcon status={s.status} />
              {s.label}
            </div>
            {i < stages.length - 1 && (
              <div className="mx-1 h-px w-4 bg-[var(--color-border-default)]" />
            )}
          </div>
        ))
      )}
    </div>
  );
}
