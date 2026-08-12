import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import ChipScene from './ChipScene';

export default function ChipCanvas({
  chipData,
  selectedModule,
  onSelectModule,
  viewMode = 'normal',
  showCriticalPath = true,
  showCongestion = false,
  wireVisibility = true,
  className = ''
}) {
  const controlsRef = useRef();

  const handleResetView = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div className={`relative w-full h-full bg-[#050811] rounded-xl overflow-hidden ${className}`}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[50, 65, 80]} fov={45} />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping={true}
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent camera from clipping underneath die substrate
          minDistance={20}
          maxDistance={200}
        />

        {/* Ambient & Directional Semiconductor Lab Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[60, 80, 50]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-40, 50, -40]} intensity={0.8} color="#00f0ff" />
        <pointLight position={[40, 50, 40]} intensity={0.8} color="#3b82f6" />

        {/* Main 3D Semiconductor Chip Scene */}
        <ChipScene
          chipData={chipData}
          selectedModule={selectedModule}
          onSelectModule={onSelectModule}
          viewMode={viewMode}
          showCriticalPath={showCriticalPath}
          showCongestion={showCongestion}
          wireVisibility={wireVisibility}
        />
      </Canvas>
    </div>
  );
}
