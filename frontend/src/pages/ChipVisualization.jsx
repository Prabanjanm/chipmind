import React, { useState, useEffect } from 'react';
import FloorplanViewer from '../components/visualization/FloorplanViewer';
import GlassCard from '../components/common/GlassCard';
import Badge from '../components/common/Badge';
import * as api from '../services/api';
import { Layers, Clock, Flame, Cpu, ShieldCheck, Activity, RefreshCw } from 'lucide-react';

export default function ChipVisualization() {
  const [floorplanData, setFloorplanData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFloorplan() {
      try {
        setLoading(true);
        const data = await api.getFloorplan();
        setFloorplanData(data);
      } catch (err) {
        console.error('Failed to load floorplan data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFloorplan();
  }, []);

  if (loading || !floorplanData) {
    return (
      <div className="flex h-96 w-full items-center justify-center font-mono text-cyan-400">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin" />
          <span>Rendering High-Resolution Chip Die Netlist Layout...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold font-mono tracking-tight text-white flex items-center gap-2.5">
            <Layers className="h-7 w-7 text-cyan-400" />
            Interactive SVG Chip Floorplan & Netlist Studio
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Physical layout inspection, STA critical timing path tracing & wire routing congestion heatmap
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <Badge variant="cyan" size="md">
            SkyWater 130nm PDK
          </Badge>
          <Badge variant="emerald" size="md">
            Die Size: 12,000 µm²
          </Badge>
        </div>
      </div>

      {/* Main Interactive Floorplan Viewer Container */}
      <FloorplanViewer
        modules={floorplanData.modules}
        timingPath={floorplanData.timingPath}
        congestionHotspots={floorplanData.congestionMap}
      />

      {/* Die Specifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Timing Critical Path Breakdown Panel */}
        <GlassCard className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4 text-rose-400" />
              Critical Timing Path Details
            </h3>
            <Badge variant="rose" size="sm">Slack: -0.42 ns</Badge>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-slate-400">
              <span>Total Delay:</span>
              <span className="font-bold text-rose-400">{floorplanData.timingPath.totalDelay}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Logic Gate Depth:</span>
              <span className="text-slate-200">{floorplanData.timingPath.logicDepth} gates</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Start Register:</span>
              <span className="text-cyan-400 truncate max-w-[160px]">{floorplanData.timingPath.startPoint}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>End Register:</span>
              <span className="text-cyan-400 truncate max-w-[160px]">{floorplanData.timingPath.endPoint}</span>
            </div>
          </div>
        </GlassCard>

        {/* Wire Congestion Heatmap Breakdown Panel */}
        <GlassCard className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              Routing Congestion Breakdown
            </h3>
            <Badge variant="amber" size="sm">Peak: 32%</Badge>
          </div>

          <div className="space-y-2">
            {floorplanData.congestionMap.map((spot, i) => (
              <div key={i} className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${spot.intensity === 'high' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                  {spot.label}
                </span>
                <span className="text-slate-400 font-bold">{spot.intensity.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Silicon Die Technology Specs */}
        <GlassCard className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              PDK & Package Summary
            </h3>
            <Badge variant="emerald" size="sm">Verified</Badge>
          </div>

          <div className="space-y-2 text-slate-400">
            <div className="flex justify-between">
              <span>Tech Node:</span>
              <span className="text-slate-200">SkyWater 130nm CMOS</span>
            </div>
            <div className="flex justify-between">
              <span>Total Gates:</span>
              <span className="text-cyan-400 font-bold">179,800 Gates</span>
            </div>
            <div className="flex justify-between">
              <span>Supply Voltage:</span>
              <span className="text-slate-200">1.8 V Nominal</span>
            </div>
            <div className="flex justify-between">
              <span>Max Junction Temp:</span>
              <span className="text-amber-400">62.4 °C</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
