import React, { useState } from 'react';
import GlassCard from '../common/GlassCard';
import Badge from '../common/Badge';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Activity,
  Zap,
  Layers,
  Clock,
  Eye,
  EyeOff,
  Cpu,
  Flame,
  Info,
  Maximize2
} from 'lucide-react';

export default function FloorplanViewer({
  modules = [],
  timingPath = null,
  congestionHotspots = [],
  compact = false
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Toggles
  const [showCriticalPath, setShowCriticalPath] = useState(true);
  const [showCongestion, setShowCongestion] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  // Active hover / selection state
  const [hoveredModule, setHoveredModule] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);

  // Zoom handlers
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.6));
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Drag pan handlers
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Calculations for total die area
  const totalDieArea = 12000; // µm²
  const usedArea = modules.reduce((acc, m) => acc + (m.area || 0), 0);
  const utilPercent = ((usedArea / totalDieArea) * 100).toFixed(1);

  return (
    <div className="space-y-4">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-xs">
        {/* View Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleZoomIn}
            className="flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-700 hover:text-cyan-400 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            <span>In</span>
          </button>
          <button
            onClick={handleZoomOut}
            className="flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-700 hover:text-cyan-400 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
            <span>Out</span>
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-400 hover:text-white transition-colors"
            title="Reset View"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset ({Math.round(zoom * 100)}%)</span>
          </button>
        </div>

        {/* Feature Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowCriticalPath(prev => !prev)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 border transition-all ${
              showCriticalPath
                ? 'bg-rose-950/80 text-rose-300 border-rose-500/40 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            <Clock className="h-3.5 w-3.5 text-rose-400" />
            <span>Critical Path</span>
          </button>

          <button
            onClick={() => setShowCongestion(prev => !prev)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 border transition-all ${
              showCongestion
                ? 'bg-amber-950/80 text-amber-300 border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span>Congestion Overlay</span>
          </button>

          <button
            onClick={() => setShowLabels(prev => !prev)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 border transition-all ${
              showLabels
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>Labels</span>
          </button>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <GlassCard className="relative overflow-hidden p-0 select-none cursor-grab active:cursor-grabbing border-slate-800/90">
        <div
          className={`w-full overflow-hidden bg-[#070A10] bg-chip-grid ${compact ? 'h-72' : 'h-[500px]'}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <svg
            className="h-full w-full"
            viewBox="0 0 700 550"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {/* Neon Glow Filter for Critical Path */}
              <filter id="neonGlowPath" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Silicon die grid pattern */}
              <pattern id="siliconGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" strokeWidth="0.5" opacity="0.4" />
              </pattern>

              {/* Congestion Heatmap Gradient */}
              <radialGradient id="congestionHeat" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.6" />
                <stop offset="70%" stopColor="#F59E0B" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Transform Group for Pan & Zoom */}
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {/* Die Boundary / Outer Package Frame */}
              <rect
                x="20"
                y="20"
                width="660"
                height="510"
                rx="12"
                fill="#0B0F17"
                stroke="#1E293B"
                strokeWidth="3"
              />
              <rect
                x="25"
                y="25"
                width="650"
                height="500"
                rx="8"
                fill="url(#siliconGrid)"
                stroke="#00F0FF"
                strokeWidth="0.8"
                strokeDasharray="4 2"
                opacity="0.6"
              />

              {/* Corner Chip Guard Rings & I/O Ring Markers */}
              {['25,25', '665,25', '25,515', '665,515'].map((pos, idx) => {
                const [cx, cy] = pos.split(',').map(Number);
                return (
                  <g key={`corner-${idx}`}>
                    <circle cx={cx} cy={cy} r="6" fill="#00F0FF" opacity="0.6" />
                    <circle cx={cx} cy={cy} r="3" fill="#070A10" />
                  </g>
                );
              })}

              {/* Sub-Module Blocks */}
              {modules.map((mod) => {
                const isHovered = hoveredModule?.id === mod.id;
                const isSelected = selectedModule?.id === mod.id;

                return (
                  <g
                    key={mod.id}
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredModule(mod)}
                    onMouseLeave={() => setHoveredModule(null)}
                    onClick={() => setSelectedModule(mod)}
                  >
                    {/* Module Block Rect */}
                    <rect
                      x={mod.x}
                      y={mod.y}
                      width={mod.width}
                      height={mod.height}
                      rx="6"
                      fill={mod.color || '#1E293B'}
                      fillOpacity={isHovered ? 0.9 : 0.7}
                      stroke={
                        isSelected ? '#00F0FF' :
                        isHovered ? '#3B82F6' :
                        mod.critical ? '#EF4444' : mod.stroke || '#334155'
                      }
                      strokeWidth={isSelected ? 3 : isHovered ? 2.5 : mod.critical ? 2 : 1.5}
                      className="transition-all"
                    />

                    {/* Circuit Net Sub-Lines Inside Block */}
                    <path
                      d={`M ${mod.x + 10} ${mod.y + 15} H ${mod.x + mod.width - 10}`}
                      stroke={mod.stroke || '#00F0FF'}
                      strokeWidth="1"
                      opacity="0.25"
                    />

                    {/* Critical Bottleneck Alert Icon/Marker */}
                    {mod.critical && (
                      <circle
                        cx={mod.x + mod.width - 15}
                        cy={mod.y + 15}
                        r="5"
                        fill="#EF4444"
                        className="animate-ping"
                      />
                    )}

                    {/* Module Text Label */}
                    {showLabels && (
                      <g>
                        <text
                          x={mod.x + 12}
                          y={mod.y + 32}
                          fill={isHovered ? '#00F0FF' : '#E2E8F0'}
                          fontSize="12"
                          fontWeight="bold"
                          fontFamily="JetBrains Mono"
                        >
                          {mod.label}
                        </text>
                        <text
                          x={mod.x + 12}
                          y={mod.y + 48}
                          fill="#94A3B8"
                          fontSize="10"
                          fontFamily="JetBrains Mono"
                        >
                          {mod.area} µm² • {mod.power}W
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Congestion Overlay */}
              {showCongestion && congestionHotspots && (
                <g pointerEvents="none">
                  {congestionHotspots.map((spot, idx) => (
                    <g key={`spot-${idx}`}>
                      <rect
                        x={spot.x}
                        y={spot.y}
                        width={spot.width}
                        height={spot.height}
                        rx="8"
                        fill="url(#congestionHeat)"
                      />
                      <rect
                        x={spot.x}
                        y={spot.y}
                        width={spot.width}
                        height={spot.height}
                        rx="8"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="1.5"
                        strokeDasharray="4 2"
                        opacity="0.8"
                      />
                      <text
                        x={spot.x + 8}
                        y={spot.y + 18}
                        fill="#F59E0B"
                        fontSize="9"
                        fontWeight="bold"
                        fontFamily="JetBrains Mono"
                      >
                        🔥 {spot.label}
                      </text>
                    </g>
                  ))}
                </g>
              )}

              {/* Timing Critical Path Overlay (Animated Neon Line) */}
              {showCriticalPath && timingPath && timingPath.pathNodes && (
                <g pointerEvents="none">
                  {/* Glowing background stroke */}
                  <path
                    d={timingPath.pathNodes
                      .map((node, i) => `${i === 0 ? 'M' : 'L'} ${node.x} ${node.y}`)
                      .join(' ')}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="5"
                    filter="url(#neonGlowPath)"
                    opacity="0.7"
                  />
                  {/* Animated dashes */}
                  <path
                    d={timingPath.pathNodes
                      .map((node, i) => `${i === 0 ? 'M' : 'L'} ${node.x} ${node.y}`)
                      .join(' ')}
                    fill="none"
                    stroke="#00F0FF"
                    strokeWidth="2.5"
                    className="animate-timing-path"
                  />

                  {/* Waypoint Delay Markers */}
                  {timingPath.pathNodes.map((node, idx) => (
                    <g key={`node-${idx}`}>
                      <circle cx={node.x} cy={node.y} r="5" fill="#EF4444" stroke="#00F0FF" strokeWidth="1.5" />
                      <rect
                        x={node.x + 8}
                        y={node.y - 12}
                        width="64"
                        height="18"
                        rx="4"
                        fill="#070A10"
                        stroke="#EF4444"
                        strokeWidth="1"
                        opacity="0.9"
                      />
                      <text
                        x={node.x + 12}
                        y={node.y + 1}
                        fill="#00F0FF"
                        fontSize="9"
                        fontWeight="bold"
                        fontFamily="JetBrains Mono"
                      >
                        {node.delay}
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </g>
          </svg>

          {/* Quick HUD Overlay Stats */}
          <div className="absolute top-3 left-3 pointer-events-none flex flex-col gap-1 font-mono text-xs">
            <div className="rounded border border-slate-800 bg-slate-950/80 px-2.5 py-1 text-slate-300 backdrop-blur-md">
              <span className="text-slate-500">Area Utilization:</span>{' '}
              <span className="font-bold text-cyan-400">{utilPercent}%</span> ({usedArea.toLocaleString()} / {totalDieArea.toLocaleString()} µm²)
            </div>
            {timingPath && (
              <div className="rounded border border-rose-900/60 bg-slate-950/80 px-2.5 py-1 text-rose-300 backdrop-blur-md flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-rose-400" />
                <span>Max Delay: <strong className="text-rose-400">{timingPath.totalDelay}</strong></span>
              </div>
            )}
          </div>
        </div>

        {/* Hover / Inspector Drawer Bar */}
        {(hoveredModule || selectedModule) && (
          <div className="border-t border-slate-800 bg-slate-950/90 p-4 font-mono text-xs text-slate-300 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-950 border border-cyan-500/30 text-cyan-400 font-bold">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  {(hoveredModule || selectedModule).label}
                  <Badge variant={(hoveredModule || selectedModule).critical ? 'rose' : 'cyan'} size="sm">
                    {(hoveredModule || selectedModule).type}
                  </Badge>
                </h4>
                <p className="text-slate-400 text-xs font-sans">
                  {(hoveredModule || selectedModule).description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs">
              <div>
                <span className="text-slate-500 block">Area:</span>
                <span className="font-bold text-white">{(hoveredModule || selectedModule).area} µm²</span>
              </div>
              <div>
                <span className="text-slate-500 block">Power:</span>
                <span className="font-bold text-amber-400">{(hoveredModule || selectedModule).power} W</span>
              </div>
              <div>
                <span className="text-slate-500 block">Gate Count:</span>
                <span className="font-bold text-cyan-400">{(hoveredModule || selectedModule).gateCount?.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Temperature:</span>
                <span className="font-bold text-rose-400">{(hoveredModule || selectedModule).temperature}</span>
              </div>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
