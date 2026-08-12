/**
 * Physical placement/layout data, as would be produced by:
 *   RTL -> Yosys -> OpenROAD -> DEF -> DEF parser -> this JSON shape
 *
 * The current backend does not run OpenROAD/place-and-route, so this
 * data does not exist yet. This type is the contract the 3D view is
 * built against so it can render real DEF-derived placement the moment
 * a backend endpoint starts returning it - the frontend must never
 * fabricate coordinates to fill this shape in the meantime.
 */

export interface PhysicalCell {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  area: number;
  module: string;
  critical: boolean;
  ai_modified: boolean;
  orientation?: string | null;
  fixed?: boolean;
  // Per-instance delay/power are not computed by the placement-only
  // OpenROAD flow (that requires a full parasitics-aware STA/power
  // run) - optional and omitted entirely rather than sent as
  // misleading zeros when unavailable.
  delay?: number;
  power?: number;
  fan_in?: number;
  fan_out?: number;
}

export interface PhysicalNet {
  id: string;
  source: string;
  targets: string[];
  routed?: boolean;
}

export interface PhysicalModule {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PhysicalLayout {
  die: { width: number; height: number };
  cells: PhysicalCell[];
  nets: PhysicalNet[];
  modules: PhysicalModule[];
}
