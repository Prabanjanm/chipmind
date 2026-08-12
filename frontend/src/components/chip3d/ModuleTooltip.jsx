import React from 'react';
import Card from '../common/Card';
import { Box, X } from 'lucide-react';

export default function ModuleTooltip({ moduleData, onClose }) {
  if (!moduleData) return null;

  return (
    <Card
      title={`MODULE: ${moduleData.name}`}
      subtitle={`Category: ${moduleData.category || 'Semiconductor Core Block'}`}
      icon={Box}
      action={
        onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        )
      }
      className="w-full"
    >
      <div className="space-y-4 font-mono text-xs">
        <p className="text-slate-700 font-sans text-xs">{moduleData.description || 'Semiconductor logic block.'}</p>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <div className="p-2 rounded bg-white border border-slate-200 shadow-sm">
            <span className="text-slate-500 block text-[10px]">DIE AREA</span>
            <strong className="text-slate-900 text-sm">{moduleData.area} µm²</strong>
          </div>

          <div className="p-2 rounded bg-white border border-slate-200 shadow-sm">
            <span className="text-slate-500 block text-[10px]">UTILIZATION</span>
            <strong className="text-emerald-700 text-sm">{moduleData.utilization || 78}%</strong>
          </div>

          <div className="p-2 rounded bg-white border border-slate-200 shadow-sm">
            <span className="text-slate-500 block text-[10px]">TIMING DELAY</span>
            <strong className="text-blue-700 text-sm">{typeof moduleData.timing === 'number' ? `${moduleData.timing} ns` : moduleData.timing}</strong>
          </div>

          <div className="p-2 rounded bg-white border border-slate-200 shadow-sm">
            <span className="text-slate-500 block text-[10px]">CONGESTION</span>
            <strong className="text-amber-700 text-sm">{typeof moduleData.congestion === 'number' ? `${moduleData.congestion}%` : moduleData.congestion}</strong>
          </div>

          <div className="p-2 rounded bg-white border border-slate-200 shadow-sm">
            <span className="text-slate-500 block text-[10px]">EST. POWER</span>
            <strong className="text-purple-700 text-sm">{moduleData.power || '0.5 W'}</strong>
          </div>

          <div className="p-2 rounded bg-white border border-slate-200 shadow-sm">
            <span className="text-slate-500 block text-[10px]">CELL COUNT</span>
            <strong className="text-slate-800 text-sm">{moduleData.cellCount || 150} cells</strong>
          </div>
        </div>

        <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200 flex justify-between">
          <span>BOUNDING BOX: [{moduleData.width} x {moduleData.depth || moduleData.height || 15} µm]</span>
          <span>LAYER: Metal {moduleData.layer || 1}</span>
        </div>
      </div>
    </Card>
  );
}
