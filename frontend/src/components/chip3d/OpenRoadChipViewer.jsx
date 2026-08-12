import React, { useRef, useState, useEffect, useMemo } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Eye, Layers, Activity, Maximize2, Flame, Grid } from 'lucide-react';

export default function OpenRoadChipViewer({
  chipData,
  selectedModule,
  onSelectModule,
  viewMode = 'placement', // 'placement' | 'routing' | 'congestion' | 'timing' | 'density'
  showCriticalPath = true,
  showCongestion = false,
  layerVisibility = {
    stdCells: true,
    macros: true,
    powerGrid: true,
    met1: true,
    met2: true,
    met3: true,
    criticalPath: true,
    pins: true
  },
  className = ''
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredObject, setHoveredObject] = useState(null);

  // Helper dataset generation for standard cells & routing lines
  const stdCells = useMemo(() => {
    // Generate ~916 realistic standard cells distributed on placement rows
    const cells = [];
    const cellTypes = [
      { type: 'NAND2', w: 1.2, h: 2.8, color: '#3b82f6' },
      { type: 'NOR2', w: 1.2, h: 2.8, color: '#06b6d4' },
      { type: 'DFF', w: 2.4, h: 2.8, color: '#8b5cf6' },
      { type: 'FA', w: 3.2, h: 2.8, color: '#10b981' },
      { type: 'MUX', w: 2.0, h: 2.8, color: '#f59e0b' },
      { type: 'INV', w: 0.8, h: 2.8, color: '#64748b' }
    ];

    let cellId = 0;
    for (let row = 0; row < 24; row++) {
      const y = 8 + row * 3.4;
      // Skip macro areas
      let x = 8;
      while (x < 92) {
        // Check if inside hard macro coordinates
        const insideMacro1 = x >= 10 && x <= 46 && y >= 55 && y <= 88; // Cache L1
        const insideMacro2 = x >= 50 && x <= 88 && y >= 55 && y <= 88; // Multiplier
        const insideMacro3 = x >= 10 && x <= 48 && y >= 10 && y <= 48; // Reg file
        const insideMacro4 = x >= 56 && x <= 88 && y >= 10 && y <= 32; // Clock gen

        if (insideMacro1 || insideMacro2 || insideMacro3 || insideMacro4) {
          x += 4;
          continue;
        }

        const t = cellTypes[Math.floor((x * 7 + row * 13) % cellTypes.length)];
        const isCritical = (row === 6 || row === 7 || row === 14) && x > 40 && x < 65;

        cells.push({
          id: `cell_${cellId++}`,
          name: `sky130_fd_sc_hd__${t.type.toLowerCase()}_1_${cellId}`,
          type: t.type,
          x: parseFloat(x.toFixed(1)),
          y: parseFloat(y.toFixed(1)),
          width: t.w,
          height: t.h,
          color: isCritical ? '#ef4444' : t.color,
          isCritical,
          timing: isCritical ? 0.42 : 0.08,
          density: Math.min(1.0, 0.3 + ((x % 10) / 10) * 0.7)
        });

        x += t.w + 0.4;
      }
    }
    return cells;
  }, []);

  // Hard macros dataset
  const macros = useMemo(() => [
    {
      id: 'sram_cache',
      name: 'CACHE_L1_SRAM',
      type: 'SRAM Macro',
      x: 10,
      y: 56,
      w: 35,
      h: 32,
      color: '#0284c7',
      pins: 64,
      area: 2400,
      timing: '1.15 ns',
      congestion: 19
    },
    {
      id: 'mul_accel',
      name: 'BOOTH_MUL_ARRAY',
      type: 'Hardware Multiplier Macro',
      x: 52,
      y: 56,
      w: 35,
      h: 32,
      color: '#7c3aed',
      pins: 48,
      area: 1200,
      timing: '0.94 ns',
      congestion: 15
    },
    {
      id: 'reg_file',
      name: 'REGISTER_FILE_32X32',
      type: 'Register File Macro',
      x: 10,
      y: 10,
      w: 36,
      h: 38,
      color: '#2563eb',
      pins: 40,
      area: 1800,
      timing: '0.45 ns',
      congestion: 8
    },
    {
      id: 'clock_tree',
      name: 'CLK_H_TREE_GEN',
      type: 'Clock Generator',
      x: 56,
      y: 10,
      w: 30,
      h: 22,
      color: '#d97706',
      pins: 16,
      area: 420,
      timing: '0.12 ns',
      congestion: 24
    }
  ], []);

  // Routing track wires dataset across Met1-Met5
  const routingTracks = useMemo(() => {
    const tracks = [];
    // Horizontal Met1 tracks
    for (let r = 0; r < 24; r++) {
      const y = 8 + r * 3.4;
      tracks.push({ layer: 'met1', dir: 'h', x1: 8, y1: y + 0.8, x2: 92, y2: y + 0.8, color: '#3b82f6' });
    }
    // Vertical Met2 tracks
    for (let c = 0; c < 30; c++) {
      const x = 8 + c * 2.8;
      tracks.push({ layer: 'met2', dir: 'v', x1: x, y1: 8, x2: x, y2: 92, color: '#ef4444' });
    }
    // Met3 & Met4 interconnect routes
    tracks.push(
      { layer: 'met3', dir: 'h', x1: 28, y1: 29, x2: 70, y2: 29, color: '#10b981' },
      { layer: 'met3', dir: 'h', x1: 28, y1: 72, x2: 70, y2: 72, color: '#10b981' },
      { layer: 'met4', dir: 'v', x1: 28, y1: 29, x2: 28, y2: 72, color: '#06b6d4' },
      { layer: 'met4', dir: 'v', x1: 70, y1: 29, x2: 70, y2: 72, color: '#06b6d4' }
    );
    return tracks;
  }, []);

  // Critical path wire segments
  const criticalPathSegments = useMemo(() => [
    { x1: 28, y1: 29, x2: 52, y2: 29 },
    { x1: 52, y1: 29, x2: 52, y2: 56 },
    { x1: 52, y1: 56, x2: 70, y2: 56 },
    { x1: 70, y1: 56, x2: 70, y2: 72 },
    { x1: 70, y1: 72, x2: 28, y2: 72 },
    { x1: 28, y1: 72, x2: 28, y2: 29 }
  ], []);

  // Outer I/O Pin Pads
  const ioPins = useMemo(() => {
    const pins = [];
    for (let i = 0; i < 10; i++) {
      const pos = 10 + i * 8.8;
      pins.push({ id: `pin_top_${i}`, name: `IO_TOP_${i}`, x: pos, y: 1.5, w: 4, h: 3, side: 'top' });
      pins.push({ id: `pin_bot_${i}`, name: `IO_BOT_${i}`, x: pos, y: 95.5, w: 4, h: 3, side: 'bottom' });
      pins.push({ id: `pin_left_${i}`, name: `IO_LEFT_${i}`, x: 1.5, y: pos, w: 3, h: 4, side: 'left' });
      pins.push({ id: `pin_right_${i}`, name: `IO_RIGHT_${i}`, x: 95.5, y: pos, w: 3, h: 4, side: 'right' });
    }
    return pins;
  }, []);

  // Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear background (Dark Silicon Die Canvas)
    ctx.fillStyle = '#0a0e17';
    ctx.fillRect(0, 0, width, height);

    ctx.save();

    // Apply Pan & Zoom transformation matrix
    ctx.translate(width / 2 + pan.x, height / 2 + pan.y);
    ctx.scale(zoom, zoom);

    // Map 0-100 um coordinates to canvas coordinates (-250 to +250)
    const scale = 5.0; // 100um = 500px
    const toCanvasX = (uX) => (uX - 50) * scale;
    const toCanvasY = (uY) => (uY - 50) * scale;
    const toCanvasW = (uW) => uW * scale;
    const toCanvasH = (uH) => uH * scale;

    // 1. Grid Background
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let g = 0; g <= 100; g += 5) {
      const cX = toCanvasX(g);
      ctx.beginPath();
      ctx.moveTo(cX, toCanvasY(0));
      ctx.lineTo(cX, toCanvasY(100));
      ctx.stroke();

      const cY = toCanvasY(g);
      ctx.beginPath();
      ctx.moveTo(toCanvasX(0), cY);
      ctx.lineTo(toCanvasX(100), cY);
      ctx.stroke();
    }

    // 2. Die Boundary (Outer Package)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.0;
    ctx.strokeRect(toCanvasX(0), toCanvasY(0), toCanvasW(100), toCanvasH(100));

    // 3. Core Placement Boundary
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(toCanvasX(6), toCanvasY(6), toCanvasW(88), toCanvasH(88));
    ctx.setLineDash([]);

    // 4. Power Grid (VDD/VSS Ring & Straps)
    if (layerVisibility.powerGrid !== false) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(toCanvasX(5), toCanvasY(5), toCanvasW(90), toCanvasH(90));

      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.0;
      ctx.strokeRect(toCanvasX(4), toCanvasY(4), toCanvasW(92), toCanvasH(92));

      // Vertical Power Straps
      [25, 50, 75].forEach((pX) => {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(toCanvasX(pX), toCanvasY(5));
        ctx.lineTo(toCanvasX(pX), toCanvasY(95));
        ctx.stroke();
      });
    }

    // 5. Standard Cell Placement Rows
    for (let r = 0; r < 24; r++) {
      const rY = 8 + r * 3.4;
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.5)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(toCanvasX(6), toCanvasY(rY));
      ctx.lineTo(toCanvasX(94), toCanvasY(rY));
      ctx.stroke();
    }

    // 6. Dense Standard Cell Instances
    if (viewMode === 'placement' || viewMode === 'density' || layerVisibility.stdCells) {
      stdCells.forEach((c) => {
        const cX = toCanvasX(c.x);
        const cY = toCanvasY(c.y);
        const cW = toCanvasW(c.width);
        const cH = toCanvasH(c.height);

        if (viewMode === 'density') {
          // Density Heatmap mode
          ctx.fillStyle = c.density > 0.8 ? 'rgba(239, 68, 68, 0.7)' : c.density > 0.5 ? 'rgba(245, 158, 11, 0.6)' : 'rgba(37, 99, 235, 0.4)';
        } else {
          ctx.fillStyle = c.color;
        }

        ctx.fillRect(cX, cY, cW, cH);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.3;
        ctx.strokeRect(cX, cY, cW, cH);
      });
    }

    // 7. Hard Macro Blocks
    if (layerVisibility.macros !== false) {
      macros.forEach((m) => {
        const mX = toCanvasX(m.x);
        const mY = toCanvasY(m.y);
        const mW = toCanvasW(m.w);
        const mH = toCanvasH(m.h);

        const isSel = selectedModule?.id === m.id;

        // Macro Body fill
        ctx.fillStyle = isSel ? '#1d4ed8' : m.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(mX, mY, mW, mH);
        ctx.globalAlpha = 1.0;

        // Macro Border
        ctx.strokeStyle = isSel ? '#ffffff' : '#38bdf8';
        ctx.lineWidth = isSel ? 2.5 : 1.5;
        ctx.strokeRect(mX, mY, mW, mH);

        // Macro Text Label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.fillText(m.name, mX + 8, mY + 18);
        ctx.font = '9px Inter, sans-serif';
        ctx.fillStyle = '#93c5fd';
        ctx.fillText(m.type, mX + 8, mY + 32);

        // Macro Pin Terminal Dots
        ctx.fillStyle = '#f59e0b';
        for (let p = 0; p < 8; p++) {
          ctx.fillRect(mX + 6 + p * (mW / 9), mY + 2, 3, 3);
          ctx.fillRect(mX + 6 + p * (mW / 9), mY + mH - 5, 3, 3);
        }
      });
    }

    // 8. Metal Routing Layer Tracks
    if (viewMode === 'routing' || layerVisibility.met1 || layerVisibility.met2) {
      routingTracks.forEach((t) => {
        if ((t.layer === 'met1' && !layerVisibility.met1) || (t.layer === 'met2' && !layerVisibility.met2)) return;

        ctx.strokeStyle = t.color;
        ctx.lineWidth = t.layer === 'met3' || t.layer === 'met4' ? 1.5 : 0.8;
        ctx.beginPath();
        ctx.moveTo(toCanvasX(t.x1), toCanvasY(t.y1));
        ctx.lineTo(toCanvasX(t.x2), toCanvasY(t.y2));
        ctx.stroke();
      });
    }

    // 9. GCell Routing Congestion Heatmap Overlay
    if (viewMode === 'congestion' || showCongestion) {
      for (let cX = 10; cX <= 90; cX += 10) {
        for (let cY = 10; cY <= 90; cY += 10) {
          const intensity = Math.abs(Math.sin(cX * 0.1 + cY * 0.15));
          if (intensity > 0.4) {
            ctx.fillStyle = intensity > 0.85 ? 'rgba(239, 68, 68, 0.55)' : intensity > 0.65 ? 'rgba(245, 158, 11, 0.45)' : 'rgba(16, 185, 129, 0.35)';
            ctx.fillRect(toCanvasX(cX - 5), toCanvasY(cY - 5), toCanvasW(10), toCanvasH(10));
          }
        }
      }
    }

    // 10. Critical Path Glowing Wire Overlay
    if ((viewMode === 'timing' || showCriticalPath) && layerVisibility.criticalPath !== false) {
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 10;

      criticalPathSegments.forEach((seg) => {
        ctx.beginPath();
        ctx.moveTo(toCanvasX(seg.x1), toCanvasY(seg.y1));
        ctx.lineTo(toCanvasX(seg.x2), toCanvasY(seg.y2));
        ctx.stroke();
      });

      ctx.shadowBlur = 0;

      // Waypoint Pulse Balls
      criticalPathSegments.forEach((seg) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(toCanvasX(seg.x1), toCanvasY(seg.y1), 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 11. I/O Pin Pads Around Perimeter
    if (layerVisibility.pins !== false) {
      ioPins.forEach((p) => {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(toCanvasX(p.x), toCanvasY(p.y), toCanvasW(p.w), toCanvasH(p.h));
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(toCanvasX(p.x), toCanvasY(p.y), toCanvasW(p.w), toCanvasH(p.h));
      });
    }

    ctx.restore();
  }, [zoom, pan, viewMode, showCriticalPath, showCongestion, layerVisibility, selectedModule, stdCells, macros, routingTracks, criticalPathSegments, ioPins]);

  // Pan Mouse Handlers
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => Math.min(3.0, Math.max(0.5, prev + delta)));
  };

  // Canvas Click Handler to select objects
  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const width = canvas.width;
    const height = canvas.height;
    const scale = 5.0;

    // Convert mouse canvas coordinates back to microns
    const cX = (mouseX - (width / 2 + pan.x)) / zoom;
    const cY = (mouseY - (height / 2 + pan.y)) / zoom;
    const uX = cX / scale + 50;
    const uY = cY / scale + 50;

    // Check hit against hard macros first
    const hitMacro = macros.find((m) => uX >= m.x && uX <= m.x + m.w && uY >= m.y && uY <= m.y + m.h);
    if (hitMacro) {
      onSelectModule && onSelectModule(hitMacro);
      return;
    }

    // Check hit against standard cells
    const hitCell = stdCells.find((c) => uX >= c.x && uX <= c.x + c.width && uY >= c.y && uY <= c.y + c.height);
    if (hitCell) {
      onSelectModule && onSelectModule(hitCell);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full bg-slate-950 rounded-xl overflow-hidden shadow-sm select-none border border-slate-800 ${className}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onClick={handleCanvasClick}
    >
      <canvas
        ref={canvasRef}
        width={900}
        height={650}
        className="w-full h-full cursor-crosshair block"
      />

      {/* Layer Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-10 bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg text-slate-300 font-mono text-[10px] space-y-1.5 backdrop-blur-md pointer-events-none">
        <div className="font-bold text-slate-100 font-sans border-b border-slate-800 pb-1 mb-1">
          OpenROAD Layer Legend
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#3b82f6]" /> Met1 (H)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#ef4444]" /> Met2 (V)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#10b981]" /> Met3 (H)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#06b6d4]" /> Met4 (V)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#ec4899]" /> Critical Path</span>
        </div>
      </div>

      {/* Navigation Controls Floating Buttons */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 bg-slate-900/90 p-1.5 rounded-lg border border-slate-800 backdrop-blur-md">
        <button
          onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.min(3.0, z + 0.2)); }}
          className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-blue-600 transition"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.max(0.5, z - 0.2)); }}
          className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-blue-600 transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); setZoom(1.0); setPan({ x: 0, y: 0 }); }}
          className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-blue-600 transition"
          title="Fit to Screen"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
