import React from 'react';
import { Eye, Activity, Flame, Maximize2, Layers, RotateCcw, Box, Compass } from 'lucide-react';

export default function LayerControls({
  viewMode,
  setViewMode,
  showCriticalPath,
  setShowCriticalPath,
  showCongestion,
  setShowCongestion,
  cameraPreset = 'ISOMETRIC',
  setCameraPreset,
  visibleLayers = { m1: true, m2: true, m3: true, via: true },
  setVisibleLayers,
  onResetView
}) {
  const modes = [
    { id: 'normal', label: 'NORMAL', icon: Eye, desc: 'Functional placement & layer color coding' },
    { id: 'timing', label: 'TIMING', icon: Activity, desc: 'Highlights critical timing path & delays' },
    { id: 'congestion', label: 'CONGESTION', icon: Flame, desc: '3D elevated GCell routing congestion' },
    { id: 'area', label: 'AREA', icon: Maximize2, desc: 'Physical cell/macro 3D area extrusion' },
    { id: 'routing', label: 'ROUTING', icon: Layers, desc: 'Stacked Met1-Met3 routing & via posts' }
  ];

  const presets = [
    { id: 'ISOMETRIC', label: '3D ISOMETRIC', icon: Box },
    { id: 'TOP', label: 'TOP VIEW', icon: Compass },
    { id: 'SIDE', label: 'SIDE VIEW', icon: Layers }
  ];

  const layersList = [
    { key: 'm1', label: 'M1', color: 'bg-sky-50 text-sky-700 border-sky-300' },
    { key: 'm2', label: 'M2', color: 'bg-indigo-50 text-indigo-700 border-indigo-300' },
    { key: 'm3', label: 'M3', color: 'bg-teal-50 text-teal-700 border-teal-300' },
    { key: 'via', label: 'VIA', color: 'bg-amber-50 text-amber-700 border-amber-300' }
  ];

  const toggleLayer = (key) => {
    if (setVisibleLayers) {
      setVisibleLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    }
  };

  return (
    <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm font-mono text-xs flex flex-wrap items-center justify-between gap-3">
      {/* 1. View Mode Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = viewMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setViewMode(m.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
              title={m.desc}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Simplified 4-Layer Control Pills: [ M1 ] [ M2 ] [ M3 ] [ VIA ] */}
      <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-200">
        <span className="text-[10px] text-slate-500 font-bold px-1.5 uppercase">LAYERS:</span>
        {layersList.map((l) => {
          const isVisible = visibleLayers[l.key] !== false;
          return (
            <button
              key={l.key}
              onClick={() => toggleLayer(l.key)}
              className={`px-2.5 py-1 rounded text-xs font-extrabold border transition ${
                isVisible
                  ? `${l.color} shadow-sm font-bold`
                  : 'bg-white text-slate-400 border-slate-200 line-through opacity-60'
              }`}
            >
              {l.label}
            </button>
          );
        })}
      </div>

      {/* 3. Camera View Presets */}
      <div className="flex items-center gap-1 bg-blue-50/60 p-1 rounded-lg border border-blue-200/60">
        <span className="text-[10px] text-blue-700 font-bold px-2 uppercase">CAMERA:</span>
        {presets.map((p) => {
          const Icon = p.icon;
          const isActive = cameraPreset === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setCameraPreset && setCameraPreset(p.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-blue-700 hover:bg-blue-100/60'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Feature Toggles & Reset */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowCriticalPath(!showCriticalPath)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition ${
            showCriticalPath
              ? 'bg-rose-50 text-rose-700 border-rose-300 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-rose-600" />
          <span>TIMING PATH</span>
        </button>

        {onResetView && (
          <button
            onClick={onResetView}
            className="p-1.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition"
            title="Reset Camera Angle"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
