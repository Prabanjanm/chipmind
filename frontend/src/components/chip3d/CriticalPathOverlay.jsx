import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function CriticalPathOverlay({ criticalPathData, modules = [], visible = true }) {
  const pulseSphereRef = useRef();

  if (!visible || !criticalPathData) return null;

  // Extract waypoints from either waypoints array or module ID list (e.g. ["regfile", "alu"])
  let waypoints = [];

  if (Array.isArray(criticalPathData.waypoints)) {
    waypoints = criticalPathData.waypoints.map((wp) => new THREE.Vector3(wp.x, wp.y, wp.z));
  } else if (Array.isArray(criticalPathData)) {
    // Array of module IDs
    waypoints = criticalPathData
      .map((modId) => {
        const mod = modules.find((m) => m.id === modId || m.name?.toLowerCase() === modId.toLowerCase());
        if (!mod) return null;
        const xPos = mod.x || 0;
        const zPos = mod.z !== undefined ? mod.z : (mod.y !== undefined ? mod.y - 40 : 0);
        return new THREE.Vector3(xPos, 5, zPos);
      })
      .filter(Boolean);
  }

  if (waypoints.length < 2) return null;

  const curve = new THREE.CatmullRomCurve3(waypoints);

  // Animate pulse traveling along the 3D critical path
  useFrame(({ clock }) => {
    if (pulseSphereRef.current) {
      const t = (clock.getElapsedTime() * 0.4) % 1.0;
      const point = curve.getPoint(t);
      pulseSphereRef.current.position.copy(point);
    }
  });

  return (
    <group>
      {/* 3D Glowing Critical Path Tube */}
      <mesh>
        <tubeGeometry args={[curve, 64, 0.9, 12, false]} />
        <meshStandardMaterial
          color="#ff0055"
          emissive="#ff0055"
          emissiveIntensity={1.5}
          roughness={0.1}
          metalness={0.8}
          transparent={true}
          opacity={0.9}
        />
      </mesh>

      {/* Waypoint Markers */}
      {waypoints.map((pt, i) => (
        <mesh key={i} position={pt}>
          <sphereGeometry args={[1.2, 16, 16]} />
          <meshStandardMaterial
            color="#ff0055"
            emissive="#ff0055"
            emissiveIntensity={2.0}
          />
        </mesh>
      ))}

      {/* Moving Signal Pulse Sphere */}
      <mesh ref={pulseSphereRef}>
        <sphereGeometry args={[1.8, 16, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#00f0ff"
          emissiveIntensity={3.0}
        />
      </mesh>
    </group>
  );
}
