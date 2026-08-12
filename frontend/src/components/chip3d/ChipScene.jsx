import React from 'react';
import ModuleBlock from './ModuleBlock';
import RoutingLines from './RoutingLines';
import CriticalPathOverlay from './CriticalPathOverlay';
import CongestionHeatmap from './CongestionHeatmap';

export default function ChipScene({
  chipData,
  selectedModule,
  onSelectModule,
  viewMode = 'normal',
  showCriticalPath = true,
  showCongestion = false,
  wireVisibility = true
}) {
  if (!chipData) return null;

  const { width = 100, height = 100, substrateColor = '#0b101d' } = chipData.chip || {};

  return (
    <group>
      {/* 1. Silicon Die Substrate Base */}
      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[width * 1.1, 1, height * 1.1]} />
        <meshStandardMaterial
          color={substrateColor}
          roughness={0.4}
          metalness={0.8}
        />
      </mesh>

      {/* Die Surface Guard Ring & Metallic Outline */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width * 1.05, height * 1.05]} />
        <meshBasicMaterial
          color="#00f0ff"
          wireframe={true}
          transparent={true}
          opacity={0.3}
        />
      </mesh>

      {/* Substrate Grid Pattern */}
      <gridHelper
        args={[width * 1.1, 20, '#00f0ff', '#1e293b']}
        position={[0, 0.1, 0]}
      />

      {/* Golden I/O Pad Ring Corners */}
      {[-width * 0.52, width * 0.52].map((x, i) =>
        [-height * 0.52, height * 0.52].map((z, j) => (
          <mesh key={`${i}-${j}`} position={[x, 0.5, z]}>
            <boxGeometry args={[4, 2, 4]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
          </mesh>
        ))
      )}

      {/* 2. Dynamically Rendered 3D Module Blocks from JSON */}
      {chipData.modules &&
        chipData.modules.map((mod) => (
          <ModuleBlock
            key={mod.id}
            moduleData={mod}
            isSelected={selectedModule?.id === mod.id}
            onSelect={onSelectModule}
            viewMode={viewMode}
            isCritical={
              Array.isArray(chipData.criticalPath)
                ? chipData.criticalPath.includes(mod.id)
                : mod.id === 'alu' || mod.id === 'mul_div'
            }
          />
        ))}

      {/* 3. 3D Metal Interconnect Wire Layer */}
      <RoutingLines connections={chipData.connections} visible={wireVisibility} />

      {/* 4. Glowing 3D Critical Timing Path Line */}
      <CriticalPathOverlay
        criticalPathData={chipData.criticalPath}
        modules={chipData.modules}
        visible={showCriticalPath}
      />

      {/* 5. 3D Routing Congestion Intensity Grid */}
      <CongestionHeatmap
        congestionData={chipData.congestion}
        visible={showCongestion || viewMode === 'congestion'}
      />
    </group>
  );
}
