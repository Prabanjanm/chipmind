import * as THREE from "three";
import type { PhysicalCell } from "@/types/physical";

export type CellCategory = "control" | "memory" | "datapath" | "io" | "other";

export function categorizeCellType(cellType: string): CellCategory {
  const t = cellType.toUpperCase();
  if (t.includes("DFF") || t.includes("LATCH")) return "memory";
  if (t.includes("MUX")) return "control";
  if (t.startsWith("BUF") || t.includes("PAD") || t.includes("IO")) return "io";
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
    t.startsWith("ADD")
  ) {
    return "datapath";
  }
  return "other";
}

const CATEGORY_COLOR: Record<CellCategory, string> = {
  control: "#a78bfa",
  memory: "#fbbf24",
  datapath: "#34d399",
  io: "#fb923c",
  other: "#3a4257",
};

interface AppearanceInput {
  cell: PhysicalCell;
  selected: boolean;
  areaThreshold: number;
}

export function cellColor({ cell, selected, areaThreshold }: AppearanceInput): THREE.Color {
  let hex = CATEGORY_COLOR[categorizeCellType(cell.type)];

  if (cell.area > areaThreshold) hex = "#fbbf24"; // high-area
  if (cell.ai_modified) hex = "#60a5fa";
  if (cell.critical) hex = "#f87171";
  if (selected) hex = "#34d399";

  return new THREE.Color(hex);
}

export const LEGEND: Array<{ label: string; color: string }> = [
  { label: "Normal", color: "#3a4257" },
  { label: "Critical Path", color: "#f87171" },
  { label: "Selected", color: "#34d399" },
  { label: "AI Modified", color: "#60a5fa" },
  { label: "High Area", color: "#fbbf24" },
  { label: "Control", color: "#a78bfa" },
  { label: "Memory", color: "#fbbf24" },
  { label: "Datapath", color: "#34d399" },
  { label: "I/O", color: "#fb923c" },
];
