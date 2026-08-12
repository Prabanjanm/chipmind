import type { CellCategory } from "@/types/netlist";

export const CATEGORY_COLOR: Record<CellCategory, string> = {
  control: "#a78bfa",
  memory: "#fbbf24",
  datapath: "#34d399",
  io: "#fb923c",
  logic: "#5f6a80",
  other: "#3a4257",
};

export const CATEGORY_LABEL: Record<CellCategory, string> = {
  control: "Control",
  memory: "Memory",
  datapath: "Datapath",
  io: "I/O",
  logic: "Logic",
  other: "Other",
};
