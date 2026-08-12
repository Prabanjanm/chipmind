import { useRef } from "react";
import CytoscapeComponent from "react-cytoscapejs";
import type { Core, ElementDefinition, LayoutOptions, StylesheetCSS } from "cytoscape";

interface CytoscapeCanvasProps {
  elements: ElementDefinition[];
  stylesheet: StylesheetCSS[];
  layout: LayoutOptions;
  onNodeClick?: (id: string) => void;
  height?: number;
}

export function CytoscapeCanvas({
  elements,
  stylesheet,
  layout,
  onNodeClick,
  height = 460,
}: CytoscapeCanvasProps) {
  const cyRef = useRef<Core | null>(null);

  return (
    <CytoscapeComponent
      elements={elements}
      stylesheet={stylesheet}
      layout={layout}
      style={{ width: "100%", height }}
      cy={(cy) => {
        cyRef.current = cy;
        cy.removeAllListeners();
        if (onNodeClick) {
          cy.on("tap", "node", (evt) => onNodeClick(evt.target.id()));
        }
      }}
      wheelSensitivity={0.25}
    />
  );
}
