import React, { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import OpenRoad3DChipScene from './OpenRoad3DChipScene';

// Camera Preset Controller Component
function CameraController({ cameraPreset, resetTrigger }) {
  const { camera } = useThree();
  const controlsRef = useRef();

  useEffect(() => {
    if (!controlsRef.current) return;

    if (cameraPreset === 'TOP') {
      camera.position.set(0, 110, 0.1);
      controlsRef.current.target.set(0, 0, 0);
    } else if (cameraPreset === 'SIDE') {
      camera.position.set(100, 15, 0);
      controlsRef.current.target.set(0, 0, 0);
    } else if (cameraPreset === 'ISOMETRIC' || cameraPreset === 'RESET') {
      camera.position.set(70, 70, 70);
      controlsRef.current.target.set(0, 0, 0);
    }

    camera.updateProjectionMatrix();
    controlsRef.current.update();
  }, [cameraPreset, resetTrigger, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping={true}
      dampingFactor={0.05}
      maxPolarAngle={Math.PI / 2 - 0.05}
      minDistance={15}
      maxDistance={250}
    />
  );
}

export default function OpenRoad3DChipCanvas({
  chipData,
  selectedModule,
  onSelectModule,
  viewMode = 'normal',
  showCriticalPath = true,
  showCongestion = false,
  cameraPreset = 'ISOMETRIC',
  resetTrigger = 0,
  visibleLayers = { m1: true, m2: true, m3: true, via: true },
  selectedLayer = 'all',
  explodedView = false,
  className = ''
}) {
  return (
    <div className={`w-full h-full relative bg-slate-950 rounded-xl overflow-hidden select-none ${className}`}>
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <PerspectiveCamera makeDefault position={[70, 70, 70]} fov={45} />
        <CameraController cameraPreset={cameraPreset} resetTrigger={resetTrigger} />

        {/* Ambient & Studio Lighting */}
        <ambientLight intensity={0.9} />
        <directionalLight
          position={[50, 80, 50]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-40, 40, -40]} intensity={0.6} />
        <pointLight position={[0, 30, 0]} intensity={0.8} color="#00f0ff" />

        {/* Core 3D Scene */}
        <OpenRoad3DChipScene
          chipData={chipData}
          selectedModule={selectedModule}
          onSelectModule={onSelectModule}
          viewMode={viewMode}
          showCriticalPath={showCriticalPath}
          showCongestion={showCongestion}
          visibleLayers={visibleLayers}
          selectedLayer={selectedLayer}
          explodedView={explodedView}
        />
      </Canvas>
    </div>
  );
}
