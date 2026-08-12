import { useMemo } from "react";
import type { CellCategory, LogicCompositionGraph } from "@/types/netlist";
import { useWorkflow } from "@/context/WorkflowContext";

/**
 * Categorizes a real synthesized cell type name for display coloring only.
 * This is a naming-convention heuristic over cells the backend actually
 * reported - it never invents cell counts or connectivity.
 */
function categorize(cellType: string): CellCategory {
  const t = cellType.toUpperCase();

  if (t.includes("DFF") || t.includes("LATCH") || t.includes("SDFF")) {
    return "memory";
  }
  if (t.includes("MUX")) return "control";
  if (t.startsWith("BUF") || t.includes("TBUF") || t.includes("CLKBUF")) {
    return "io";
  }
  if (
    t.startsWith("AND") ||
    t.startsWith("OR") ||
    t.startsWith("NAND") ||
    t.startsWith("NOR") ||
    t.startsWith("XOR") ||
    t.startsWith("XNOR") ||
    t.startsWith("INV") ||
    t.startsWith("AOI") ||
    t.startsWith("OAI") ||
    t.startsWith("ADD") ||
    t.startsWith("FA") ||
    t.startsWith("HA")
  ) {
    return "datapath";
  }
  if (t.includes("LOGIC")) return "logic";
  return "other";
}

export function useNetlist(): {
  graph: LogicCompositionGraph | null;
  available: boolean;
} {
  const { analysis, topModule } = useWorkflow();

  const graph = useMemo<LogicCompositionGraph | null>(() => {
    const cellTypes = analysis.data?.synthesis?.metrics?.cell_types;
    if (!cellTypes || Object.keys(cellTypes).length === 0) return null;

    const criticalTypes = new Set(
      (analysis.data?.timing?.critical_path ?? []).map((c) => c.type),
    );

    const nodes = Object.entries(cellTypes)
      .map(([cellType, count]) => ({
        id: cellType,
        cellType,
        count,
        category: categorize(cellType),
        onCriticalPath: criticalTypes.has(cellType),
      }))
      .sort((a, b) => b.count - a.count);

    const totalCells = nodes.reduce((sum, n) => sum + n.count, 0);

    return { topModule, totalCells, nodes };
  }, [analysis.data, topModule]);

  return { graph, available: graph !== null };
}
