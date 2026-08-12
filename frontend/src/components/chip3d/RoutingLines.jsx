import React from 'react';
import * as THREE from 'three';

export default function RoutingLines({ connections, visible = true }) {
  if (!visible || !connections || connections.length === 0) return null;

  return (
    <group>
      {connections.map((conn, idx) => {
        const points = conn.points.map((p) => new THREE.Vector3(...p));
        const curve = new THREE.CatmullRomCurve3(points);

        return (
          <mesh key={idx}>
            <tubeGeometry args={[curve, 32, conn.wireWidth || 0.5, 8, false]} />
            <meshStandardMaterial
              color={conn.color || '#00f0ff'}
              emissive={conn.color || '#00f0ff'}
              emissiveIntensity={0.6}
              metalness={0.9}
              roughness={0.1}
              transparent={true}
              opacity={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
}
