import React from 'react';

export default function CongestionHeatmap({ congestionData, visible = false }) {
  if (!visible || !congestionData || congestionData.length === 0) return null;

  const getColor = (intensity) => {
    if (intensity > 0.8) return '#ef4444'; // Red
    if (intensity > 0.5) return '#f59e0b'; // Amber
    if (intensity > 0.3) return '#10b981'; // Green
    return '#3b82f6'; // Blue
  };

  return (
    <group position={[0, 0.4, 0]}>
      {congestionData.map((tile, i) => (
        <mesh key={i} position={[tile.x, 0, tile.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[9.5, 9.5]} />
          <meshBasicMaterial
            color={getColor(tile.intensity)}
            transparent={true}
            opacity={tile.intensity * 0.75}
            side={2}
          />
        </mesh>
      ))}
    </group>
  );
}
