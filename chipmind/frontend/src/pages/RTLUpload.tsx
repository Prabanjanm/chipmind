import { useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, FileCode2 } from "lucide-react";
import { UploadDropzone } from "@/components/rtl/UploadDropzone";
import { Panel } from "@/components/common/Panel";
import { Badge } from "@/components/common/Badge";
import { ErrorState } from "@/components/common/ErrorState";
import { EmptyState } from "@/components/common/EmptyState";
import { useProjects } from "@/hooks/useProjects";
import { useDesigns } from "@/hooks/useDesigns";
import { useWorkflow } from "@/context/WorkflowContext";
import { normalizeApiError } from "@/api/client";
import type { Design } from "@/types/design";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function RTLUpload() {
  const navigate = useNavigate();
  const { projects, loading: projectsLoading, create: createProject } = useProjects();
  const { selectedProjectId, setSelectedProjectId, selectDesign, topModule, setTopModule } =
    useWorkflow();
  const { upload } = useDesigns(selectedProjectId);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<Design | null>(null);
  const [newProjectName, setNewProjectName] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);

  async function handleFile(file: File) {
    if (!selectedProjectId) {
      setError("Select or create a project before uploading.");
      return;
    }
    setUploading(true);
    setError(null);
    setUploaded(null);
    try {
      const design = await upload(file);
      setUploaded(design);
      // selectDesign() scans the RTL and auto-fills the real top
      // module (or leaves it blank for the user if ambiguous) -
      // never guess from the filename/design name here.
      selectDesign(design);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setUploading(false);
    }
  }

  async function handleCreateProject() {
    if (!newProjectName.trim()) return;
    setCreatingProject(true);
    try {
      const project = await createProject({ name: newProjectName.trim() });
      setSelectedProjectId(project.id);
      setNewProjectName("");
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setCreatingProject(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">RTL Upload</h1>
        <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
          Upload a Verilog / SystemVerilog / VHDL source to create a new design.
        </p>
      </div>

      <Panel title="Project">
        {projectsLoading ? (
          <div className="text-sm text-[var(--color-text-tertiary)]">Loading projects…</div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <select
              className="rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-inset)] px-2.5 py-1.5 text-sm text-[var(--color-text-primary)] outline-none"
              value={selectedProjectId ?? ""}
              onChange={(e) => setSelectedProjectId(e.target.value || null)}
            >
              <option value="" disabled>
                Select a project
              </option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <span className="text-xs text-[var(--color-text-tertiary)]">or create new:</span>

            <input
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="Project name"
              className="rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-inset)] px-2.5 py-1.5 text-sm text-[var(--color-text-primary)] outline-none"
            />
            <button
              onClick={handleCreateProject}
              disabled={!newProjectName.trim() || creatingProject}
              className="rounded-md border border-[var(--color-cyan)]/40 px-3 py-1.5 text-xs font-medium text-[var(--color-cyan)] hover:bg-[var(--color-cyan-soft)] disabled:opacity-40"
            >
              {creatingProject ? "Creating…" : "Create"}
            </button>
          </div>
        )}

        {projects.length === 0 && !projectsLoading && (
          <div className="mt-3">
            <EmptyState title="No projects yet" description="Create a project above to start uploading designs." />
          </div>
        )}
      </Panel>

      <UploadDropzone onFileSelected={handleFile} disabled={!selectedProjectId || uploading} />

      {uploading && (
        <div className="flex items-center gap-2 text-sm text-[var(--color-cyan)]">
          <Loader2 size={15} className="animate-spin" />
          Uploading and validating filename…
        </div>
      )}

      {error && <ErrorState message={error} />}

      {uploaded && (
        <Panel title="Upload Complete">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-2 sm:col-span-3">
              <CheckCircle2 size={16} className="text-[var(--color-green)]" />
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                {uploaded.filename} uploaded successfully
              </span>
            </div>
            <Detail label="Filename" value={uploaded.filename} />
            <Detail label="File Size" value={formatBytes(uploaded.file_size)} />
            <Detail label="Language" value={uploaded.language} />
            <Detail label="Version" value={`v${uploaded.version}`} />
            <Detail label="Status" value={<Badge tone="cyan">{uploaded.status}</Badge>} />
            <Detail
              label="Top Module"
              value={
                <input
                  value={topModule}
                  onChange={(e) => setTopModule(e.target.value)}
                  placeholder="module name"
                  className="w-32 rounded border border-[var(--color-border-default)] bg-[var(--color-bg-inset)] px-2 py-0.5 text-xs"
                />
              }
            />
          </div>

          <button
            onClick={() => navigate("/")}
            disabled={!topModule.trim()}
            className="mt-5 flex items-center gap-2 rounded-md bg-[var(--color-cyan)] px-4 py-2 text-sm font-medium text-[#04222a] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FileCode2 size={15} />
            Analyze Design
          </button>
        </Panel>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
        {label}
      </div>
      <div className="mt-0.5 text-sm text-[var(--color-text-primary)]">{value}</div>
    </div>
  );
}
