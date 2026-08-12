import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { listDesigns } from "@/api/designs";
import type { Design } from "@/types/design";
import { useWorkflow } from "@/context/WorkflowContext";
import { useNetlist } from "@/hooks/useNetlist";

interface SearchResult {
  kind: "design" | "cell" | "module" | "page";
  label: string;
  sub: string;
  to: string;
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [designs, setDesigns] = useState<Design[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { topModule, selectDesign } = useWorkflow();
  const { graph } = useNetlist();

  useEffect(() => {
    if (open && designs.length === 0) {
      listDesigns()
        .then((res) => setDesigns(res.designs))
        .catch(() => setDesigns([]));
    }
  }, [open, designs.length]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 0);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const out: SearchResult[] = [];

    for (const design of designs) {
      if (
        design.id.toLowerCase().includes(q) ||
        design.name.toLowerCase().includes(q) ||
        design.filename.toLowerCase().includes(q)
      ) {
        out.push({
          kind: "design",
          label: design.name,
          sub: `${design.id} · v${design.version}`,
          to: "/designs",
        });
      }
    }

    if (topModule && topModule.toLowerCase().includes(q)) {
      out.push({
        kind: "module",
        label: topModule,
        sub: "Top module",
        to: "/chip",
      });
    }

    for (const node of graph?.nodes ?? []) {
      if (node.cellType.toLowerCase().includes(q)) {
        out.push({
          kind: "cell",
          label: node.cellType,
          sub: `${node.count} instances · ${node.category}`,
          to: "/netlist",
        });
      }
    }

    const pageMatches: Array<[string, string, string]> = [
      ["critical", "Critical Path", "/critical-path"],
      ["ppa", "PPA Analysis", "/ppa"],
      ["power", "PPA Analysis", "/ppa"],
      ["timing", "Critical Path", "/critical-path"],
      ["area", "PPA Analysis", "/ppa"],
      ["report", "Reports", "/reports"],
      ["history", "Optimization History", "/history"],
      ["optimi", "AI Optimization", "/optimize"],
      ["upload", "RTL Upload", "/upload"],
    ];

    for (const [keyword, label, to] of pageMatches) {
      if (keyword.includes(q) || q.includes(keyword)) {
        out.push({ kind: "page", label, sub: "Page", to });
      }
    }

    return out.slice(0, 8);
  }, [query, designs, topModule, graph]);

  function goTo(result: SearchResult, design?: Design) {
    if (result.kind === "design" && design) selectDesign(design);
    navigate(result.to);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="relative w-full max-w-sm">
      <div
        className="flex items-center gap-2 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-inset)] px-3 py-1.5 text-sm text-[var(--color-text-tertiary)] transition-colors focus-within:border-[var(--color-cyan-dim)]"
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus();
        }}
      >
        <Search size={14} />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search cell, net, module, design…"
          className="w-full bg-transparent text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-tertiary)]"
        />
        <kbd className="hidden rounded border border-[var(--color-border-default)] px-1.5 py-0.5 text-[10px] text-[var(--color-text-tertiary)] sm:block">
          Ctrl K
        </kbd>
        {query && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setQuery("");
            }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {open && query && (
        <div className="absolute top-full left-0 z-50 mt-1 w-full overflow-hidden rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-panel-raised)] shadow-xl">
          {results.length === 0 ? (
            <div className="px-3 py-3 text-sm text-[var(--color-text-tertiary)]">
              No matches for "{query}"
            </div>
          ) : (
            <ul>
              {results.map((r, i) => (
                <li key={`${r.kind}-${r.label}-${i}`}>
                  <button
                    onClick={() =>
                      goTo(
                        r,
                        r.kind === "design"
                          ? designs.find((d) => d.name === r.label)
                          : undefined,
                      )
                    }
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-black/5"
                  >
                    <span className="truncate">{r.label}</span>
                    <span className="shrink-0 text-xs text-[var(--color-text-tertiary)]">
                      {r.sub}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      )}
    </div>
  );
}
