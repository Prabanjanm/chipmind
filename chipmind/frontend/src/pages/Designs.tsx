import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { FolderOpen, PlayCircle, Sparkles, Loader2 } from "lucide-react";
import { Panel } from "@/components/common/Panel";
import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { useProjects } from "@/hooks/useProjects";
import { useDesigns } from "@/hooks/useDesigns";
import { useWorkflow } from "@/context/WorkflowContext";
import type { Design } from "@/types/design";

export default function Designs() {
  const navigate = useNavigate();
  const { projects, loading: projectsLoading } = useProjects();
  const { selectedProjectId, setSelectedProjectId, selectedDesignId, selectDesign, analysis } =
    useWorkflow();
  const { designs, loading, error, refetch } = useDesigns(selectedProjectId);

  function open(design: Design) {
    selectDesign(design);
    navigate("/");
  }

  function analyzeNow(design: Design) {
    selectDesign(design);
    navigate("/");
  }

  function optimizeNow(design: Design) {
    selectDesign(design);
    navigate("/optimize");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Designs</h1>
          <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
            All RTL designs uploaded to ChipMind.
          </p>
        </div>
        <select
          className="rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-inset)] px-2.5 py-1.5 text-sm"
          value={selectedProjectId ?? ""}
          onChange={(e) => setSelectedProjectId(e.target.value || null)}
          disabled={projectsLoading}
        >
          <option value="" disabled>
            {projectsLoading ? "Loading…" : "Select project"}
          </option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {error && <ErrorState message={error} onRetry={refetch} />}

      {loading && (
        <div className="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)]">
          <Loader2 size={14} className="animate-spin" /> Loading designs…
        </div>
      )}

      {!loading && !error && designs.length === 0 && (
        <EmptyState
          title="No designs uploaded"
          description="Upload an RTL design to begin the ChipMind analysis pipeline."
        />
      )}

      {!loading && designs.length > 0 && (
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] text-left text-[11px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                  <th className="px-4 py-2.5">Design</th>
                  <th className="px-4 py-2.5">Version</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Area (µm²)</th>
                  <th className="px-4 py-2.5">Timing (ns)</th>
                  <th className="px-4 py-2.5">Power (mW)</th>
                  <th className="px-4 py-2.5">Created</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {designs.map((design) => {
                  const cached =
                    selectedDesignId === design.id && analysis.data?.ppa?.summary
                      ? analysis.data.ppa.summary
                      : null;
                  return (
                    <tr
                      key={design.id}
                      className="border-b border-[var(--color-border-subtle)] last:border-0 hover:bg-black/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-[var(--color-text-primary)]">
                          {design.name}
                        </div>
                        <div className="mono text-[11px] text-[var(--color-text-tertiary)]">
                          {design.id}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                        v{design.version}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={design.status === "optimized" ? "purple" : "neutral"}>
                          {design.status}
                        </Badge>
                      </td>
                      <td className="mono px-4 py-3 text-[var(--color-text-secondary)]">
                        {cached ? cached.area_um2.toFixed(3) : "—"}
                      </td>
                      <td className="mono px-4 py-3 text-[var(--color-text-secondary)]">
                        {cached ? cached.delay_ns.toFixed(3) : "—"}
                      </td>
                      <td className="mono px-4 py-3 text-[var(--color-text-secondary)]">
                        {cached ? cached.total_power_mw.toFixed(3) : "—"}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text-tertiary)]">
                        {new Date(design.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <IconAction label="Open" onClick={() => open(design)}>
                            <FolderOpen size={14} />
                          </IconAction>
                          <IconAction label="Analyze" onClick={() => analyzeNow(design)}>
                            <PlayCircle size={14} />
                          </IconAction>
                          <IconAction label="Optimize" onClick={() => optimizeNow(design)}>
                            <Sparkles size={14} />
                          </IconAction>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      className="rounded-md border border-[var(--color-border-default)] p-1.5 text-[var(--color-text-secondary)] hover:border-[var(--color-cyan)]/40 hover:text-[var(--color-cyan)]"
    >
      {children}
    </button>
  );
}
