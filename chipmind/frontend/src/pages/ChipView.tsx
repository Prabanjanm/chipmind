import { useMemo, useState } from "react";
import type * as Cytoscape from "cytoscape";
import { Boxes } from "lucide-react";
import { Panel } from "@/components/common/Panel";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/common/Badge";
import { CytoscapeCanvas } from "@/components/chip/CytoscapeCanvas";
import { CategoryLegend } from "@/components/chip/CategoryLegend";
import { CATEGORY_COLOR } from "@/components/chip/categoryColors";
import { useWorkflow } from "@/context/WorkflowContext";
import { useNetlist } from "@/hooks/useNetlist";

export default function ChipView() {
  const { selectedDesign } = useWorkflow();
  const { graph, available } = useNetlist();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { elements, stylesheet } = useMemo(() => {
    if (!graph) return { elements: [] as Cytoscape.ElementDefinition[], stylesheet: [] as Cytoscape.StylesheetCSS[] };

    const els: Cytoscape.ElementDefinition[] = [
      {
        data: { id: "chip", label: `CHIP · ${graph.topModule}` },
      },
    ];

    const categories = Array.from(new Set(graph.nodes.map((n) => n.category)));

    for (const category of categories) {
      els.push({
        data: { id: `cat:${category}`, label: category.toUpperCase(), parent: "chip" },
      });
    }

    for (const node of graph.nodes) {
      els.push({
        data: {
          id: node.id,
          label: `${node.cellType}\n×${node.count}`,
          parent: `cat:${node.category}`,
          critical: node.onCriticalPath,
          category: node.category,
        },
      });
    }

    const sheet: Cytoscape.StylesheetCSS[] = [
      {
        selector: "node#chip",
        css: {
          "background-color": "#10131a",
          "border-width": 2,
          "border-color": "#22d3ee",
          label: "data(label)",
          "text-valign": "top",
          "text-halign": "center",
          color: "#22d3ee",
          "font-size": 12,
          "font-weight": 700,
          shape: "round-rectangle",
        },
      },
      ...categories.map((category) => ({
        selector: `node#cat\\:${category}`,
        css: {
          "background-color": "#0d0f15",
          "border-width": 1.5,
          "border-color": CATEGORY_COLOR[category],
          label: "data(label)",
          "text-valign": "top",
          "text-halign": "center",
          color: CATEGORY_COLOR[category],
          "font-size": 10,
          "font-weight": 600,
          shape: "round-rectangle",
          "padding": 14,
        } as Cytoscape.StylesheetCSS["css"],
      })),
      {
        selector: "node[category]",
        css: {
          "background-color": (ele: Cytoscape.NodeSingular) =>
            CATEGORY_COLOR[ele.data("category") as keyof typeof CATEGORY_COLOR],
          label: "data(label)",
          "text-wrap": "wrap",
          "text-valign": "center",
          "text-halign": "center",
          color: "#08090c",
          "font-size": 8.5,
          "font-weight": 600,
          shape: "round-rectangle",
          width: 74,
          height: 44,
        },
      },
      {
        selector: "node[?critical]",
        css: {
          "border-width": 3,
          "border-color": "#f87171",
        },
      },
      {
        selector: "node:selected",
        css: {
          "border-width": 3,
          "border-color": "#34d399",
        },
      },
    ];

    return { elements: els, stylesheet: sheet };
  }, [graph]);

  const selectedNode = graph?.nodes.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Chip View</h1>
        <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
          Hierarchical logic composition — chip → cell category → cell type.{" "}
          <span className="text-[var(--color-amber)]">
            Logical / aggregate composition, not physical placement.
          </span>
        </p>
      </div>

      {!selectedDesign ? (
        <EmptyState title="No design selected" description="Select a design from Overview or Designs to view its hierarchy." />
      ) : !available ? (
        <EmptyState
          icon={<Boxes size={26} />}
          title="No synthesis data available"
          description='Run "Analyze Design" from the Overview page to synthesize this design and populate its cell hierarchy.'
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
          <Panel noPadding title={`${graph!.topModule} · ${graph!.totalCells} cells`}>
            <CytoscapeCanvas
              elements={elements}
              stylesheet={stylesheet}
              layout={{ name: "cose", animate: false, padding: 30 } as Cytoscape.LayoutOptions}
              onNodeClick={(id) => setSelectedId(id)}
            />
            <div className="border-t border-[var(--color-border-subtle)] p-3">
              <CategoryLegend />
            </div>
          </Panel>

          <Panel title="Selected Cell Type">
            {selectedNode ? (
              <div className="flex flex-col gap-3 text-sm">
                <div>
                  <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                    Cell Type
                  </div>
                  <div className="mono text-base font-semibold text-[var(--color-text-primary)]">
                    {selectedNode.cellType}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                    Instances
                  </div>
                  <div className="mono text-base text-[var(--color-text-primary)]">
                    {selectedNode.count}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                    Category
                  </div>
                  <Badge tone="purple">{selectedNode.category}</Badge>
                </div>
                <div>
                  <div className="text-[10px] tracking-wide text-[var(--color-text-tertiary)] uppercase">
                    Critical Path
                  </div>
                  <Badge tone={selectedNode.onCriticalPath ? "red" : "neutral"}>
                    {selectedNode.onCriticalPath ? "YES" : "NO"}
                  </Badge>
                </div>
              </div>
            ) : (
              <div className="text-sm text-[var(--color-text-tertiary)]">
                Click a cell-type block to inspect it.
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
