import { Suspense, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { RotateCcw, Maximize2 } from "lucide-react";
import type { PhysicalLayout } from "@/types/physical";
import { ChipDie } from "@/three/components/ChipDie";
import { InstancedCells } from "@/three/components/InstancedCells";
import { LEGEND } from "@/three/utils/cellAppearance";

const DIE_TARGET_SIZE = 20; // 3D world units the die's longest edge maps to

interface PhysicalSceneProps {
  layout: PhysicalLayout;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function PhysicalScene({ layout, selectedId, onSelect }: PhysicalSceneProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const scale = DIE_TARGET_SIZE / Math.max(layout.die.width, layout.die.height, 1);

  const center = useMemo<[number, number, number]>(
    () => [(layout.die.width * scale) / 2, 3, (layout.die.height * scale) / 2],
    [layout, scale],
  );

  function resetCamera() {
    controlsRef.current?.reset();
  }

  function fitChip() {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.set(...center);
    controls.object.position.set(center[0], DIE_TARGET_SIZE * 1.1, center[2] + DIE_TARGET_SIZE * 1.1);
    controls.update();
  }

  const hoveredCell = hoveredId ? layout.cells.find((c) => c.id === hoveredId) : null;

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-void)]">
      <Canvas shadows dpr={[1, 1.5]}>
        <Suspense fallback={null}>
          <PerspectiveCamera
            makeDefault
            position={[center[0] + 14, 16, center[2] + 14]}
            fov={45}
          />
          <OrbitControls ref={controlsRef} target={center} enableDamping dampingFactor={0.08} />

          <ambientLight intensity={0.55} />
          <directionalLight position={[20, 30, 10]} intensity={0.9} castShadow />
          <hemisphereLight args={["#1c2233", "#05060a", 0.4]} />

          <ChipDie
            width={layout.die.width}
            height={layout.die.height}
            scale={scale}
            modules={layout.modules}
          />

          <InstancedCells
            cells={layout.cells}
            scale={scale}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={onSelect}
            onHover={setHoveredId}
          />
        </Suspense>
      </Canvas>

      <div className="absolute top-3 right-3 flex gap-2">
        <SceneButton icon={<Maximize2 size={14} />} label="Fit Chip" onClick={fitChip} />
        <SceneButton icon={<RotateCcw size={14} />} label="Reset" onClick={resetCamera} />
      </div>

      {hoveredCell && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-panel-raised)]/90 px-3 py-1.5 text-xs text-[var(--color-text-primary)]">
          {hoveredCell.id} · {hoveredCell.type}
        </div>
      )}

      <div className="absolute bottom-3 right-3 flex flex-wrap justify-end gap-x-3 gap-y-1 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-panel-raised)]/90 px-3 py-2 text-[10px]">
        {LEGEND.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
            <span className="inline-block h-2 w-2 rounded-sm" style={{ background: item.color }} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function SceneButton({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-panel-raised)]/90 px-2.5 py-1.5 text-[11px] text-[var(--color-text-secondary)] hover:border-[var(--color-cyan)]/40 hover:text-[var(--color-cyan)]"
    >
      {icon}
      {label}
    </button>
  );
}
