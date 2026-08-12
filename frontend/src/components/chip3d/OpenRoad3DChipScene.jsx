import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export default function OpenRoad3DChipScene({
  chipData,
  selectedModule,
  onSelectModule,
  viewMode = 'normal', // 'normal' | 'timing' | 'congestion' | 'area' | 'routing'
  showCriticalPath = true,
  showCongestion = false,
  visibleLayers = { m1: true, m2: true, m3: true, via: true },
  selectedLayer = 'all',
  explodedView = false
}) {
  const pulseRef = useRef();
  const [lodLevel, setLodLevel] = useState('close'); // 'far' | 'medium' | 'close' | 'veryClose'

  // Map 0-100 um DEF coordinates to 3D Scene coordinates (-50 to +50)
  const to3D = (x, y) => [x - 50, y - 50];

  const explodedOffset = explodedView ? 1.3 : 0.08;
  const focusMap = {
    active: selectedLayer === 'all' || selectedLayer === 'active',
    m1: selectedLayer === 'all' || selectedLayer === 'm1',
    m2: selectedLayer === 'all' || selectedLayer === 'm2',
    m3: selectedLayer === 'all' || selectedLayer === 'm3'
  };

  const getLayerOpacity = (key) => (selectedLayer === 'all' || focusMap[key] ? 1.0 : 0.18);
  const getEmissiveIntensity = (key) => (selectedLayer === key ? 1.4 : 0.0);

  // Dynamic Camera Distance listener to trigger Level of Detail (LOD)
  useFrame(({ camera }) => {
    const dist = camera.position.length();
    if (dist > 150 && lodLevel !== 'far') {
      setLodLevel('far');
    } else if (dist <= 150 && dist > 95 && lodLevel !== 'medium') {
      setLodLevel('medium');
    } else if (dist <= 95 && dist > 45 && lodLevel !== 'close') {
      setLodLevel('close');
    } else if (dist <= 45 && lodLevel !== 'veryClose') {
      setLodLevel('veryClose');
    }
  });

  const mainRouting = useMemo(() => [
    { id: 'primary_m1', layerKey: 'm1', layer: 'Metal 1', x1: 10, y1: 28, x2: 90, y2: 28, elevation: 1.8, color: '#22d3ee', width: 1.6 },
    { id: 'primary_m2', layerKey: 'm2', layer: 'Metal 2', x1: 32, y1: 10, x2: 32, y2: 90, elevation: 3.6, color: '#0ea5e9', width: 1.6 },
    { id: 'primary_m3', layerKey: 'm3', layer: 'Metal 3', x1: 18, y1: 18, x2: 82, y2: 18, elevation: 5.4, color: '#7c3aed', width: 1.6 }
  ], []);

  const standardCellRegions = useMemo(() => [
    { id: 'std_region_core', x: 50, y: 50, w: 68, h: 68, color: '#1e293b', opacity: 0.16 },
    { id: 'std_region_north', x: 50, y: 25, w: 34, h: 24, color: '#0f172a', opacity: 0.15 }
  ], []);

  const rowLines = useMemo(() => Array.from({ length: 20 }, (_, r) => ({
    id: `row_${r}`,
    y: 10 + r * 4.0,
    elevation: 0.24
  })), []);

  // Hard macros 3D dataset (Richer semiconductor engineering palette)
  const macros = useMemo(() => [
    {
      id: 'sram_cache',
      name: 'CACHE_L1_SRAM',
      type: 'SRAM Macro',
      layer: 'Metal 3',
      x: 10,
      y: 56,
      w: 35,
      h: 32,
      height3d: 5.5,
      color: '#0f766e', // Deep Teal
      pins: 64,
      area: '2,400 µm²',
      timing: '1.15 ns',
      congestion: '19%',
      utilization: '88%'
    },
    {
      id: 'mul_accel',
      name: 'BOOTH_MUL_ARRAY',
      type: 'Hardware Multiplier Macro',
      layer: 'Metal 2',
      x: 52,
      y: 56,
      w: 35,
      h: 32,
      height3d: 6.0,
      color: '#4338ca', // Indigo / Purple
      pins: 48,
      area: '1,200 µm²',
      timing: '0.94 ns',
      congestion: '15%',
      utilization: '92%'
    },
    {
      id: 'reg_file',
      name: 'REGISTER_FILE_32X32',
      type: 'Register File Macro',
      layer: 'Metal 2',
      x: 10,
      y: 10,
      w: 36,
      h: 38,
      height3d: 4.8,
      color: '#1e3a8a', // Deep Royal Blue
      pins: 40,
      area: '1,800 µm²',
      timing: '0.45 ns',
      congestion: '8%',
      utilization: '84%'
    },
    {
      id: 'clock_tree',
      name: 'CLK_H_TREE_GEN',
      type: 'Clock Generator',
      layer: 'Metal 1',
      x: 56,
      y: 10,
      w: 30,
      h: 22,
      height3d: 4.0,
      color: '#b45309', // Amber Gold
      pins: 16,
      area: '420 µm²',
      timing: '0.12 ns',
      congestion: '24%',
      utilization: '75%'
    }
  ], []);

  // Standard cells 3D dataset
  const stdCells = useMemo(() => {
    const cells = [];
    const cellTypes = [
      { type: 'NAND2', w: 1.6, h: 2.8, color: '#0284c7', layer: 'Metal 1' },
      { type: 'NOR2', w: 1.6, h: 2.8, color: '#06b6d4', layer: 'Metal 1' },
      { type: 'DFF', w: 3.0, h: 2.8, color: '#6366f1', layer: 'Metal 2' },
      { type: 'FA', w: 4.0, h: 2.8, color: '#14b8a6', layer: 'Metal 3' },
      { type: 'MUX', w: 2.6, h: 2.8, color: '#3b82f6', layer: 'Metal 1' }
    ];

    let idCount = 0;
    for (let r = 0; r < 20; r++) {
      const y = 10 + r * 4.0;
      let x = 10;
      while (x < 90) {
        // Skip macro areas
        const insideMacro1 = x >= 10 && x <= 46 && y >= 55 && y <= 88;
        const insideMacro2 = x >= 50 && x <= 88 && y >= 55 && y <= 88;
        const insideMacro3 = x >= 10 && x <= 48 && y >= 10 && y <= 48;
        const insideMacro4 = x >= 56 && x <= 88 && y >= 10 && y <= 32;

        if (insideMacro1 || insideMacro2 || insideMacro3 || insideMacro4) {
          x += 5;
          continue;
        }

        const t = cellTypes[(r * 5 + Math.floor(x)) % cellTypes.length];
        const isCritical = (r === 7 || r === 12) && x > 40 && x < 65;

        cells.push({
          id: `cell_${idCount++}`,
          name: `sky130_fd_sc_hd__${t.type.toLowerCase()}_1_${idCount}`,
          type: 'Standard Cell',
          cellCategory: t.type,
          layer: t.layer,
          x: parseFloat((x * 2.4).toFixed(2)),
          y: parseFloat((y * 1.8).toFixed(2)),
          defX: x,
          defY: y,
          w: t.w,
          h: t.h,
          height3d: isCritical ? 2.5 : 1.8,
          color: isCritical ? '#ec4899' : t.color,
          isCritical,
          timing: isCritical ? '0.82 ns' : '0.14 ns',
          area: `${(t.w * t.h * 0.1).toFixed(3)} µm²`,
          utilization: '68%',
          congestion: '22%'
        });

        x += t.w + 1.2;
      }
    }
    return cells;
  }, []);

  // Stacked Metal Routing Layers dataset (M1=1.8, M2=3.6, M3=5.4)
  const metalLayers = useMemo(() => {
    const layers = [];
    // M1 Horizontal Wires (Elevation Y = 1.8, Deep Sky `#0284c7`)
    for (let r = 0; r < 16; r++) {
      const yDef = 10 + r * 5.0;
      layers.push({ id: `m1_wire_${r}`, layerKey: 'm1', name: 'Met1 Routing Track', type: 'Routing Track', layer: 'Metal 1', dir: 'H', x1: 10, y1: yDef, x2: 90, y2: yDef, elevation: 1.8, color: '#0284c7', area: '0.24 µm²', timing: '0.04 ns', utilization: '45%', congestion: '12%' });
    }
    // M2 Vertical Wires (Elevation Y = 3.6, Electric Blue/Purple `#6366f1`)
    for (let c = 0; c < 16; c++) {
      const xDef = 10 + c * 5.0;
      layers.push({ id: `m2_wire_${c}`, layerKey: 'm2', name: 'Met2 Routing Track', type: 'Routing Track', layer: 'Metal 2', dir: 'V', x1: xDef, y1: 10, x2: xDef, y2: 90, elevation: 3.6, color: '#6366f1', area: '0.28 µm²', timing: '0.06 ns', utilization: '52%', congestion: '16%' });
    }
    // M3 Horizontal Interconnect Wires (Elevation Y = 5.4, Teal/Cyan `#14b8a6`)
    layers.push(
      { id: 'm3_wire_1', layerKey: 'm3', name: 'Met3 Bus Track North', type: 'Interconnect Bus', layer: 'Metal 3', dir: 'H', x1: 28, y1: 29, x2: 70, y2: 29, elevation: 5.4, color: '#14b8a6', area: '0.45 µm²', timing: '0.09 ns', utilization: '60%', congestion: '18%' },
      { id: 'm3_wire_2', layerKey: 'm3', name: 'Met3 Bus Track South', type: 'Interconnect Bus', layer: 'Metal 3', dir: 'H', x1: 28, y1: 72, x2: 70, y2: 72, elevation: 5.4, color: '#14b8a6', area: '0.45 µm²', timing: '0.09 ns', utilization: '60%', congestion: '18%' }
    );
    return layers;
  }, []);

  // Vertical Via Pillars dataset (Elevation Y = 1.8 -> 5.4, Amber Gold `#f59e0b`)
  const vias = useMemo(() => {
    const vList = [];
    [28, 50, 70].forEach((vx, ix) => {
      [29, 56, 72].forEach((vy, iy) => {
        vList.push({
          id: `via_${ix}_${iy}`,
          name: `VIA_M1_M3_STATION_${ix}_${iy}`,
          type: 'Inter-Layer Via Pillar',
          layer: 'Via Layer',
          x: vx,
          y: vy,
          yBottom: 1.8,
          yTop: 5.4,
          area: '0.16 µm²',
          timing: '0.02 ns',
          utilization: '100%',
          congestion: '14%'
        });
      });
    });
    return vList;
  }, []);

  // Elevated 3D Critical Path Curve
  const criticalCurve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-22, 6.2, -21),
      new THREE.Vector3(2, 6.2, -21),
      new THREE.Vector3(2, 6.2, 6),
      new THREE.Vector3(20, 6.2, 6),
      new THREE.Vector3(20, 6.2, 22),
      new THREE.Vector3(-22, 6.2, 22),
      new THREE.Vector3(-22, 6.2, -21)
    ];
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  // Animate pulse traveling along the 3D critical path
  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const t = (clock.getElapsedTime() * 0.35) % 1.0;
      const pt = criticalCurve.getPoint(t);
      pulseRef.current.position.copy(pt);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Silicon Die Substrate Base Slab */}
      <mesh position={[0, -1.5, 0]}>
        <boxGeometry args={[100, 3, 100]} />
        <meshStandardMaterial
          color="#0b0f19"
          roughness={0.4}
          metalness={0.8}
        />
      </mesh>

      {/* Thin Silicon Grid Helper */}
      <gridHelper
        args={[100, 20, '#0284c7', '#1e293b']}
        position={[0, 0.05, 0]}
      />

      {/* Core Region Inset Boundary */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[88, 0.3, 88]} />
        <meshBasicMaterial color="#0284c7" wireframe={true} />
      </mesh>

      {/* 2. VDD (Gold) & VSS (Blue) Power Ring Grid */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[92, 0.4, 92]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[94, 0.3, 94]} />
        <meshStandardMaterial color="#2563eb" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Vertical Power Distribution Pillars */}
      {lodLevel !== 'far' &&
        [-25, 0, 25].map((px, i) => (
          <mesh key={i} position={[px, 0.4, 0]}>
            <boxGeometry args={[1.5, 0.4, 88]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} />
          </mesh>
        ))}

      {/* 3. Hard Macro 3D Physical Blocks (Always rendered in all LOD levels) */}
      {macros.map((m) => {
        const [posX, posZ] = to3D(m.x + m.w / 2, m.y + m.h / 2);
        const isSel = selectedModule?.id === m.id;
        const boxH = viewMode === 'area' ? 7.5 : m.height3d;

        return (
          <group key={m.id} position={[posX, boxH / 2 + 0.2, posZ]}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectModule && onSelectModule({
                  id: m.id,
                  name: m.name,
                  type: m.type,
                  layer: m.layer,
                  x: (m.x * 2.4).toFixed(2),
                  y: (m.y * 1.8).toFixed(2),
                  width: `${m.w} µm`,
                  height: `${m.h} µm`,
                  area: m.area,
                  timing: m.timing,
                  utilization: m.utilization,
                  congestion: m.congestion
                });
              }}
            >
              <boxGeometry args={[m.w, boxH, m.h]} />
              <meshStandardMaterial
                color={isSel ? '#2563eb' : m.color}
                roughness={0.2}
                metalness={0.8}
                transparent={true}
                opacity={0.9}
              />
            </mesh>

            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[m.w * 1.01, boxH * 1.01, m.h * 1.01]} />
              <meshBasicMaterial color={isSel ? '#ffffff' : '#38bdf8'} wireframe={true} />
            </mesh>

            {/* Floating 3D HTML Macro Label */}
            <Html distanceFactor={70} position={[0, boxH / 2 + 2, 0]} center>
              <div className="bg-slate-900/90 border border-cyan-500/60 px-2.5 py-1 rounded shadow-lg backdrop-blur-md font-mono text-[10px] text-slate-100 whitespace-nowrap pointer-events-none select-none">
                <strong className="text-cyan-400 block">{m.name}</strong>
                <span className="text-[9px] text-slate-400">{m.type}</span>
              </div>
            </Html>
          </group>
        );
      })}

      {/* 4. Standard Cell Region Overlays for Far & Medium LOD */}
      {lodLevel === 'far' && standardCellRegions.map((region) => {
        const [posX, posZ] = to3D(region.x, region.y);
        return (
          <mesh key={region.id} position={[posX, region.elevation, posZ]}>
            <boxGeometry args={[region.w, 0.2, region.h]} />
            <meshStandardMaterial color={region.color} transparent opacity={region.opacity} />
          </mesh>
        );
      })}

      {/* 5. Row Guides visible in Medium and above */}
      {(lodLevel === 'medium' || lodLevel === 'close' || lodLevel === 'veryClose') && rowLines.map((row) => {
        const [rowX, rowZ] = to3D(50, row.y);
        return (
          <mesh key={row.id} position={[rowX, row.elevation, rowZ]}>
            <boxGeometry args={[80, 0.08, 0.12]} />
            <meshStandardMaterial color="#334155" transparent opacity={0.45} />
          </mesh>
        );
      })}

      {/* 6. High-level routing hints in Far LOD */}
      {lodLevel === 'far' && mainRouting.map((route) => {
        const [x13D, z13D] = to3D(route.x1, route.y1);
        const [x23D, z23D] = to3D(route.x2, route.y2);
        const midX = (x13D + x23D) / 2;
        const midZ = (z13D + z23D) / 2;
        const lenX = Math.abs(x23D - x13D) || 0.8;
        const lenZ = Math.abs(z23D - z13D) || 0.8;

        return (
          <mesh key={route.id} position={[midX, route.elevation, midZ]}>
            <boxGeometry args={[lenX, 0.75, lenZ]} />
            <meshStandardMaterial color={route.color} transparent opacity={0.6} />
          </mesh>
        );
      })}

      {/* 7. 3D Standard Cell Placement Rows and Cells */}
      {(lodLevel === 'medium' || lodLevel === 'close' || lodLevel === 'veryClose') &&
        rowLines.map((row) => {
          if (lodLevel === 'medium') {
            const [rowX, rowZ] = to3D(50, row.y);
            return (
              <mesh key={`rowline-${row.id}`} position={[rowX, 0.18, rowZ]}>
                <boxGeometry args={[80, 0.06, 0.12]} />
                <meshStandardMaterial color="#334155" transparent opacity={0.35} />
              </mesh>
            );
          }
          return null;
        })}

      {(lodLevel === 'close' || lodLevel === 'veryClose') &&
        stdCells.map((c) => {
          const [posX, posZ] = to3D(c.defX + c.w / 2, c.defY + c.h / 2);
          const isSel = selectedModule?.id === c.id;
          const cellH = viewMode === 'area' ? 3.2 : c.height3d;
          const cellLayerKey = c.layer.toLowerCase().replace('metal ', 'm');
          const visible = selectedLayer === 'all' || selectedLayer === 'active' || selectedLayer === cellLayerKey;
          const layerOpacity = getLayerOpacity('active');

          return (
            <mesh
              key={c.id}
              position={[posX, cellH / 2 + 0.2 + (explodedView ? 0.4 : 0), posZ]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectModule && onSelectModule(c);
              }}
              visible={visible}
            >
              <boxGeometry args={[c.w, cellH, c.h]} />
              <meshStandardMaterial
                color={isSel ? '#2563eb' : c.color}
                roughness={0.3}
                metalness={0.6}
                transparent={true}
                opacity={isSel ? 1.0 : layerOpacity * 0.92}
              />
            </mesh>
          );
        })}

      {/* 8. Stacked 3D Metal Routing Layers (Met1=1.8, Met2=3.6, Met3=5.4) */}
      {metalLayers.map((l) => {
        if (!visibleLayers[l.layerKey]) return null;
        if (lodLevel === 'far') return null; // Only render detailed wire tracks in medium, close, and very close LOD

        const [x13D, z13D] = to3D(l.x1, l.y1);
        const [x23D, z23D] = to3D(l.x2, l.y2);

        const midX = (x13D + x23D) / 2;
        const midZ = (z13D + z23D) / 2;
        const lenX = Math.abs(x23D - x13D) || 0.8;
        const lenZ = Math.abs(z23D - z13D) || 0.8;
        const layerKey = l.layerKey;
        const visible = selectedLayer === 'all' || selectedLayer === layerKey || selectedLayer === 'active';
        const opacity = getLayerOpacity(layerKey) * (lodLevel === 'medium' ? 0.8 : 1.0);

        const isSel = selectedModule?.id === l.id;

        return (
          <mesh
            key={l.id}
            position={[midX, l.elevation + (explodedOffset * (layerKey === 'm1' ? 0 : layerKey === 'm2' ? 1 : 2)), midZ]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectModule && onSelectModule({
                id: l.id,
                name: l.name,
                type: l.type,
                layer: l.layer,
                x: (l.x1 * 2.4).toFixed(2),
                y: (l.y1 * 1.8).toFixed(2),
                width: `${lenX.toFixed(1)} µm`,
                height: `${lenZ.toFixed(1)} µm`,
                area: l.area,
                timing: l.timing,
                utilization: l.utilization,
                congestion: l.congestion
              });
            }}
            visible={visible}
          >
            <boxGeometry args={[lenX, lodLevel === 'medium' ? 0.45 : 0.32, lenZ]} />
            <meshStandardMaterial
              color={isSel ? '#ffffff' : l.color}
              emissive={isSel ? '#ffffff' : l.color}
              emissiveIntensity={isSel ? 1.2 : getEmissiveIntensity(layerKey)}
              metalness={0.9}
              roughness={0.12}
              transparent={true}
              opacity={Math.max(0.18, opacity)}
            />
          </mesh>
        );
      })}

      {/* 9. Vertical 3D Via Posts Connecting Metal Layers (Elevation Y = 1.8 -> 5.4) */}
      {visibleLayers.via && lodLevel === 'veryClose' &&
        vias.map((v) => {
          const [vX, vZ] = to3D(v.x, v.y);
          const viaHeight = v.yTop - v.yBottom;
          const midY = (v.yTop + v.yBottom) / 2;
          const isSel = selectedModule?.id === v.id;

          return (
            <mesh
              key={v.id}
              position={[vX, midY, vZ]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectModule && onSelectModule({
                  id: v.id,
                  name: v.name,
                  type: v.type,
                  layer: v.layer,
                  x: (v.x * 2.4).toFixed(2),
                  y: (v.y * 1.8).toFixed(2),
                  width: '1.0 µm',
                  height: `${viaHeight.toFixed(1)} µm`,
                  area: v.area,
                  timing: v.timing,
                  utilization: v.utilization,
                  congestion: v.congestion
                });
              }}
            >
              <cylinderGeometry args={[0.6, 0.6, viaHeight, 8]} />
              <meshStandardMaterial
                color={isSel ? '#ffffff' : '#f59e0b'}
                emissive="#f59e0b"
                emissiveIntensity={0.8}
                metalness={0.9}
                roughness={0.1}
              />
            </mesh>
          );
        })}

      {/* 7. Elevated 3D Critical Path Tube & Signal Pulse Spheres */}
      {(viewMode === 'timing' || showCriticalPath) && (
        <group>
          <mesh>
            <tubeGeometry args={[criticalCurve, 64, 0.9, 12, false]} />
            <meshStandardMaterial
              color="#ec4899"
              emissive="#ec4899"
              emissiveIntensity={2.0}
              roughness={0.1}
            />
          </mesh>

          {/* Moving Signal Pulse Sphere */}
          <mesh ref={pulseRef}>
            <sphereGeometry args={[1.8, 16, 16]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#00f0ff"
              emissiveIntensity={3.0}
            />
          </mesh>
        </group>
      )}

      {/* 8. 3D Routing Congestion Density Grid Blocks */}
      {(viewMode === 'congestion' || showCongestion) && (
        <group>
          {[-30, -15, 0, 15, 30].map((gx, i) =>
            [-30, -15, 0, 15, 30].map((gz, j) => {
              const intensity = Math.abs(Math.sin(gx * 0.1 + gz * 0.15));
              const heatH = Math.max(1, intensity * 8);
              const heatColor = intensity > 0.8 ? '#ef4444' : intensity > 0.5 ? '#f59e0b' : '#10b981';

              return (
                <mesh key={`${i}-${j}`} position={[gx, heatH / 2 + 0.3, gz]}>
                  <boxGeometry args={[12, heatH, 12]} />
                  <meshStandardMaterial
                    color={heatColor}
                    transparent={true}
                    opacity={0.65}
                  />
                </mesh>
              );
            })
          )}
        </group>
      )}

      {/* 9. Perimeter Metallic Gold I/O Pin Pads */}
      {[-48, 48].map((px, i) =>
        [-40, -20, 0, 20, 40].map((pz, j) => (
          <mesh key={`pin1-${i}-${j}`} position={[px, 0.6, pz]}>
            <boxGeometry args={[3, 1.2, 4]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
          </mesh>
        ))
      )}
    </group>
  );
}
