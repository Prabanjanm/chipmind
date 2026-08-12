import { useMemo, useState } from "react";
import type { ElementDefinition, StylesheetCSS } from "cytoscape";
import { Waypoints } from "lucide-react";
import { Panel } from "@/components/common/Panel";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/common/Badge";
import { CytoscapeCanvas } from "@/components/chip/CytoscapeCanvas";
import { useWorkflow } from "@/context/WorkflowContext";

export default function NetlistView() {
  const { selectedDesign, analysis } = useWorkflow();
  const timing = analysis.data?.timing;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const chain = timing?.critical_path ?? [];

  const { elements, stylesheet } = useMemo(() => {
    if (!timing || chain.length === 0) {
      return { elements: [] as ElementDefinition[], stylesheet: [] as StylesheetCSS[] };
    }

    const els: ElementDefinition[] = [];

    els.push({ data: { id: "IN", label: `INPUT\n${timing.startpoint ?? ""}` } });

    chain.forEach((c, i) => {
      els.push({ data: { id: `n${i}`, label: `${c.cell}\n${c.type}` } });
    });

    els.push({ data: { id: "OUT", label: `OUTPUT\n${timing.endpoint ?? ""}` } });

    const order = ["IN", ...chain.map((_, i) => `n${i}`), "OUT"];
    for (let i = 0; i < order.length - 1; i++) {
      els.push({ data: { id: `e${i}`, source: order[i], target: order[i + 1] } });
    }

    const sheet: StylesheetCSS[] = [
      {
        selector: "node",
        css: {
          "background-color": "#151922",
          "border-width": 1.5,
          "border-color": "#f87171",
          label: "data(label)",
          "text-wrap": "wrap",
          "text-valign": "center",
          "text-halign": "center",
          color: "#e7e9ee",
          "font-size": 9,
          shape: "round-rectangle",
          width: 90,
          height: 46,
        },
      },
      {
        selector: "node#IN, node#OUT",
        css: {
          "background-color": "#0e1620",
          "border-color": "#22d3ee",
          color: "#22d3ee",
          "font-weight": 700,
        },
      },
      {
        selector: "edge",
        css: {
          "line-color": "#f87171",
          "target-arrow-color": "#f87171",
          "target-arrow-shape": "triangle",
          "curve-style": "bezier",
          width: 2,
        },
      },
      {
        selector: "node:selected",
        css: { "border-color": "#34d399", "border-width": 3 },
      },
    ];

    return { elements: els, stylesheet: sheet };
  }, [timing, chain]);

  const selectedCell =
    selectedId && selectedId.startsWith("n")
      ? chain[Number(selectedId.slice(1))]
      : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Netlist View</h1>
        <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
          Gate-level connectivity along the critical timing path.{" "}
          <span className="text-[var(--color-amber)]">
            Logical connectivity, not physical placement.
          </span>
        </p>
      </div>

      {!selectedDesign ? (
        <EmptyState title="No design selected" description="Select a design to view its netlist." />
      ) : !timing || timing.status !== "passed" || chain.length === 0 ? (
        <EmptyState
          icon={<Waypoints size={26} />}
          title="No netlist connectivity data available"
          description='Run "Analyze Design" to compute the critical timing path. Full instance-level gate connectivity beyond the critical path is not exposed by the backend.'
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
          <Panel
            noPadding
            title="Critical Path Chain"
            subtitle={`${timing.startpoint ?? "?"} → ${timing.endpoint ?? "?"} · depth ${timing.logic_depth}`}
          >
            <CytoscapeCanvas
              elements={elements}
              stylesheet={stylesheet}
              layout={{ name: "breadthfirst", directed: true, spacingFactor: 1.3, padding: 30 }}
              onNodeClick={(id) => setSelectedId(id)}
            />
          </Panel>

          <Panel title="Selected Cell">
            {selectedCell ? (
              <div className="flex flex-col gap-3 text-sm">
                <Field label="Cell" value={selectedCell.cell} />
                <Field label="Type" value={selectedCell.type} />
                <div>
                  <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                    Critical Path
                  </div>
                  <Badge tone="red">YES</Badge>
                </div>
              </div>
            ) : (
              <div className="text-sm text-[var(--color-text-tertiary)]">
                Click a cell in the chain to inspect it.
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
        {label}
      </div>
      <div className="mono text-base font-semibold text-[var(--color-text-primary)]">
        {value}
      </div>
    </div>
  );
}
