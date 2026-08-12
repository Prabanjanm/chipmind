import React, { useState } from 'react';
import { Html } from '@react-three/drei';

export default function ModuleBlock({
  moduleData,
  isSelected,
  onSelect,
  viewMode = 'normal', // 'normal' | 'timing' | 'congestion' | 'area'
  isCritical = false
}) {
  const [hovered, setHovered] = useState(false);

  if (!moduleData) return null;

  const {
    id,
    name,
    x = 0,
    y,
    z,
    width = 20,
    height,
    depth,
    color,
    area = 1000,
    utilization = 75,
    timing = 0.5,
    congestion = 15,
    cellCount = 100,
    category = 'Logic Module',
    description = 'Semiconductor macro block.'
  } = moduleData;

  // Position mapping: x -> X, y or z -> Z
  const xPos = x;
  const zPos = z !== undefined ? z : (y !== undefined ? y - 40 : 0);
  
  // Dimensions mapping: width -> X size, depth or height -> Z size
  const wSize = width;
  const dSize = depth !== undefined ? depth : (height !== undefined && depth !== undefined ? depth : (height || 15));

  // Determine material color based on View Mode
  const getModuleColor = () => {
    if (viewMode === 'timing') {
      const timingVal = typeof timing === 'number' ? timing : parseFloat(timing);
      if (timingVal > 1.0) return '#ef4444'; // Red (High delay)
      if (timingVal > 0.6) return '#f59e0b'; // Amber (Medium delay)
      return '#10b981'; // Green (Fast path)
    }

    if (viewMode === 'congestion') {
      const congVal = typeof congestion === 'number' ? congestion : parseFloat(congestion);
      if (congVal > 30) return '#ef4444'; // Red
      if (congVal > 18) return '#f59e0b'; // Amber
      if (congVal > 10) return '#10b981'; // Green
      return '#3b82f6'; // Blue
    }

    if (viewMode === 'area') {
      const utilVal = typeof utilization === 'number' ? utilization : parseFloat(utilization);
      if (utilVal > 85) return '#8b5cf6'; // Purple (High density)
      if (utilVal > 70) return '#06b6d4'; // Cyan
      return '#64748b';
    }

    if (isCritical) return '#ff0055';

    return color || '#00f0ff';
  };

  const moduleColor = getModuleColor();

  // Dynamic 3D extrusion height based on Area / Utilization or height parameter
  const baseHeight = moduleData.height3d || (typeof height === 'number' && height < 20 ? height : 6);
  const boxHeight = viewMode === 'area'
    ? Math.max(3, (area / 1000) * 4)
    : baseHeight;

  return (
    <group position={[xPos, boxHeight / 2, zPos]}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect && onSelect(moduleData);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[wSize, boxHeight, dSize]} />
        <meshStandardMaterial
          color={moduleColor}
          roughness={0.2}
          metalness={0.8}
          transparent={true}
          opacity={hovered ? 0.95 : isSelected ? 0.9 : 0.75}
        />
      </mesh>

      {/* Top Border Wireframe Frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[wSize * 1.01, boxHeight * 1.01, dSize * 1.01]} />
        <meshBasicMaterial
          color={hovered || isSelected ? '#00f0ff' : '#3b82f6'}
          wireframe={true}
          transparent={true}
          opacity={hovered ? 1.0 : isSelected ? 0.9 : 0.4}
        />
      </mesh>

      {/* Hover Floating HTML 3D HUD Tooltip */}
      {hovered && (
        <Html distanceFactor={60} position={[0, boxHeight / 2 + 3, 0]} center>
          <div className="bg-slate-950/95 border border-cyan-500/60 p-3 rounded-lg shadow-[0_0_20px_rgba(0,240,255,0.4)] backdrop-blur-md font-mono text-[11px] min-w-[160px] text-slate-100 pointer-events-none select-none">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1 mb-1.5">
              <span className="font-bold text-cyan-400 font-sans text-xs">{name}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                {category}
              </span>
            </div>

            <div className="space-y-1 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Area:</span>
                <strong className="text-slate-100">{area} µm²</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Utilization:</span>
                <strong className="text-emerald-400">{utilization}%</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Timing:</span>
                <strong className="text-cyan-300">{typeof timing === 'number' ? `${timing} ns` : timing}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Congestion:</span>
                <strong className="text-amber-400">{typeof congestion === 'number' ? `${congestion}%` : congestion}</strong>
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
