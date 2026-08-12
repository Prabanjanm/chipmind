import { useEffect } from "react";
import { PlayCircle, Loader2 } from "lucide-react";
import { useProjects } from "@/hooks/useProjects";
import { useDesigns } from "@/hooks/useDesigns";
import { useWorkflow } from "@/context/WorkflowContext";

const selectClass =
  "rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-inset)] px-2.5 py-1.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-cyan-dim)]";

export function DesignSelector({ compact = false }: { compact?: boolean }) {
  const { projects, loading: projectsLoading } = useProjects();
  const {
    selectedProjectId,
    setSelectedProjectId,
    selectedDesignId,
    selectedDesign,
    selectDesign,
    topModule,
    setTopModule,
    topModuleCandidates,
    detectingTopModule,
    runAnalysis,
    analysis,
  } = useWorkflow();

  const { designs, loading: designsLoading } = useDesigns(selectedProjectId);

  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId, setSelectedProjectId]);

  return (
    <div className="panel flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="flex flex-col gap-1">
        {!compact && (
          <label className="text-[10px] uppercase tracking-wide text-[var(--color-text-tertiary)]">
            Project
          </label>
        )}
        <select
          className={selectClass}
          value={selectedProjectId ?? ""}
          onChange={(e) => setSelectedProjectId(e.target.value || null)}
          disabled={projectsLoading}
        >
          <option value="" disabled>
            {projectsLoading ? "Loading projects…" : "Select project"}
          </option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        {!compact && (
          <label className="text-[10px] uppercase tracking-wide text-[var(--color-text-tertiary)]">
            Design
          </label>
        )}
        <select
          className={selectClass}
          value={selectedDesignId ?? ""}
          onChange={(e) => {
            const d = designs.find((x) => x.id === e.target.value) ?? null;
            selectDesign(d);
          }}
          disabled={!selectedProjectId || designsLoading}
        >
          <option value="" disabled>
            {designsLoading ? "Loading designs…" : "Select design"}
          </option>
          {designs.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} (v{d.version})
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        {!compact && (
          <label className="text-[10px] uppercase tracking-wide text-[var(--color-text-tertiary)]">
            Top Module
          </label>
        )}
        <div className="relative">
          <input
            className={selectClass}
            placeholder={detectingTopModule ? "Detecting…" : "e.g. alu"}
            value={topModule}
            onChange={(e) => setTopModule(e.target.value)}
            disabled={!selectedDesign}
            list="top-module-candidates"
          />
          {detectingTopModule && (
            <Loader2
              size={13}
              className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 animate-spin text-[var(--color-text-tertiary)]"
            />
          )}
        </div>
        {topModuleCandidates.length > 1 && (
          <span className="text-[10px] text-[var(--color-amber)]">
            {topModuleCandidates.length} modules found — verify top module
          </span>
        )}
        <datalist id="top-module-candidates">
          {topModuleCandidates.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </div>

      <button
        onClick={() => runAnalysis()}
        disabled={!selectedDesign || !topModule.trim() || analysis.loading}
        className="flex items-center gap-2 self-end rounded-md bg-[var(--color-cyan)] px-3 py-1.5 text-sm font-medium text-[#04222a] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {analysis.loading ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <PlayCircle size={15} />
        )}
        Analyze Design
      </button>
    </div>
  );
}
