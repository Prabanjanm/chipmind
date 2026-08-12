import React from 'react';
import { Eye, Activity, Flame, Maximize2, Zap, Layers, RotateCcw } from 'lucide-react';

export default function LayerControls({
  viewMode,
  setViewMode,
  showCriticalPath,
  setShowCriticalPath,
  showCongestion,
  setShowCongestion,
  wireVisibility,
  setWireVisibility,
  onResetView
}) {
  const modes = [
    { id: 'normal', label: 'Normal View', icon: Eye, desc: 'Functional module categories' },
    { id: 'timing', label: 'Timing View', icon: Zap, desc: 'Slack & delay heat map' },
    { id: 'congestion', label: 'Congestion View', icon: Flame, desc: 'Route track wire density' },
    { id: 'area', label: 'Area View', icon: Maximize2, desc: 'Cell count & height scaling' }
  ];

  return (
    <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm font-mono text-xs flex flex-wrap items-center justify-between gap-3">
      {/* View Mode Selector Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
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

      {/* Feature Toggles */}
      <div className="flex items-center gap-2">
        {/* Toggle Critical Path */}
        <button
          onClick={() => setShowCriticalPath(!showCriticalPath)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition ${
            showCriticalPath
              ? 'bg-rose-50 text-rose-700 border-rose-300 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-rose-600" />
          <span>SHOW CRITICAL PATH</span>
        </button>

        {/* Toggle Congestion */}
        <button
          onClick={() => setShowCongestion(!showCongestion)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition ${
            showCongestion
              ? 'bg-amber-50 text-amber-700 border-amber-300 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-amber-600" />
          <span>SHOW CONGESTION</span>
        </button>

        {/* Toggle Interconnect Wires */}
        <button
          onClick={() => setWireVisibility(!wireVisibility)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition ${
            wireVisibility
              ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-blue-600" />
          <span>WIRES</span>
        </button>

        {/* Reset Camera View */}
        {onResetView && (
          <button
            onClick={onResetView}
            className="p-1.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition"
            title="Reset Camera Angle"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
