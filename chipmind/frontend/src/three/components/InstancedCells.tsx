import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { PhysicalCell } from "@/types/physical";
import { cellColor } from "@/three/utils/cellAppearance";

interface InstancedCellsProps {
  cells: PhysicalCell[];
  scale: number;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

/**
 * Renders every cell as one instance of a single shared box geometry via
 * THREE.InstancedMesh - this is what keeps 10k-1M cells renderable in one
 * draw call instead of one mesh per cell.
 */
export function InstancedCells({
  cells,
  scale,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
}: InstancedCellsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const areaThreshold = useMemo(() => {
    if (cells.length === 0) return Infinity;
    const sorted = [...cells].map((c) => c.area).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length * 0.9)];
  }, [cells]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();

    cells.forEach((cell, i) => {
      dummy.position.set(
        (cell.x + cell.width / 2) * scale,
        cell.critical || cell.ai_modified ? 0.6 : 0.35,
        (cell.y + cell.height / 2) * scale,
      );
      dummy.scale.set(
        Math.max(cell.width * scale, 0.15),
        cell.critical || cell.ai_modified ? 1.1 : 0.65,
        Math.max(cell.height * scale, 0.15),
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const color = cellColor({
        cell,
        selected: cell.id === selectedId || cell.id === hoveredId,
        areaThreshold,
      });
      mesh.setColorAt(i, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cells, scale, selectedId, hoveredId, areaThreshold]);

  function handleClick(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    if (e.instanceId === undefined) return;
    onSelect(cells[e.instanceId].id);
  }

  function handlePointerMove(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (e.instanceId === undefined) return;
    onHover(cells[e.instanceId].id);
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, cells.length]}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerOut={() => onHover(null)}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.5} metalness={0.15} />
    </instancedMesh>
  );
}
