import React from 'react';
import { Cpu, Maximize2, Clock, Zap, Activity, Layers, Grid, Target } from 'lucide-react';

export default function ChipInfoPanel({ metrics, chipInfo, selectedCell }) {
  const m = metrics || {
    area: '9,200 µm²',
    timing: '6.1 ns',
    slack: '+0.34 ns',
    power: '3.2 W',
    utilization: '72%',
    congestion: '18%',
    cell_count: 916,
    macro_count: 4,
    net_count: 1042
  };

  const info = chipInfo || {
    design_name: 'alu_32bit_top_opt',
    pdk: 'SkyWater 130nm (sky130_fd_sc_hd)',
    die_size: '100 x 100 µm²'
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm font-mono text-xs space-y-4">
      {/* CAD Information Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-600">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 font-sans text-xs uppercase tracking-tight">
              OPENROAD CAD METRICS
            </h3>
            <p className="text-[10px] text-slate-500">{info.pdk}</p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[10px]">
          DEF 5.8
        </span>
      </div>

      {/* Selected Object Details Inspector (Shown when clicked) */}
      {selectedCell ? (
        <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 space-y-2.5 font-mono text-xs shadow-sm">
          <div className="flex items-center justify-between text-blue-700 font-bold border-b border-blue-200/80 pb-1.5">
            <span className="flex items-center gap-1.5 uppercase text-xs tracking-wider">
              <Target className="w-4 h-4 text-blue-600" />
              SELECTED OBJECT
            </span>
            <span className="px-2 py-0.5 rounded bg-white text-blue-800 border border-blue-300 text-[10px] font-bold uppercase">
              {selectedCell.layer || 'Metal 2'}
            </span>
          </div>

          <div className="space-y-1.5 pt-1 text-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-500">Name:</span>
              <strong className="text-slate-900 font-bold">{selectedCell.name || selectedCell.id}</strong>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Type:</span>
              <strong className="text-blue-700 font-semibold">{selectedCell.type || 'Standard Cell / Macro'}</strong>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Layer:</span>
              <span className="text-purple-700 font-bold">{selectedCell.layer || 'Metal 2'}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Position:</span>
              <strong className="text-slate-900 font-mono">
                X: {selectedCell.x || '184.42'} µm, Y: {selectedCell.y || '92.16'} µm
              </strong>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Area:</span>
              <strong className="text-slate-900 font-bold">{selectedCell.area || '0.576 µm²'}</strong>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Timing:</span>
              <strong className="text-blue-700 font-bold">{selectedCell.timing || '0.82 ns'}</strong>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Utilization:</span>
              <strong className="text-emerald-700 font-bold">{selectedCell.utilization || '68%'}</strong>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Congestion:</span>
              <strong className="text-amber-700 font-bold">{selectedCell.congestion || '22%'}</strong>
            </div>
          </div>
        </div>
      ) : (
        /* Overall Chip Metrics Display (Default when no object is clicked) */
        <div className="grid grid-cols-2 gap-2 text-slate-700">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
              <Maximize2 className="w-3 h-3 text-blue-600" />
              DIE AREA
            </span>
            <strong className="text-slate-900 text-sm font-mono block">{m.area}</strong>
            <span className="text-[9px] text-slate-400 font-sans">Die: {info.die_size}</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
              <Clock className="w-3 h-3 text-blue-600" />
              TIMING DELAY
            </span>
            <strong className="text-blue-700 text-sm font-mono block">{m.timing}</strong>
            <span className="text-[9px] text-emerald-700 font-sans font-bold">Slack: {m.slack}</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
              <Zap className="w-3 h-3 text-purple-600" />
              POWER
            </span>
            <strong className="text-slate-900 text-sm font-mono block">{m.power}</strong>
            <span className="text-[9px] text-slate-400 font-sans">Dynamic switching</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
              <Grid className="w-3 h-3 text-emerald-600" />
              UTILIZATION
            </span>
            <strong className="text-emerald-700 text-sm font-mono block">{m.utilization}</strong>
            <span className="text-[9px] text-slate-400 font-sans">Placement density</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
              <Activity className="w-3.5 h-3.5 text-amber-600" />
              MAX CONGESTION
            </span>
            <strong className="text-amber-700 text-sm font-mono block">{m.congestion}</strong>
            <span className="text-[9px] text-slate-400 font-sans">Routing track load</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
              <Layers className="w-3 h-3 text-blue-600" />
              STD CELL COUNT
            </span>
            <strong className="text-slate-900 text-sm font-mono block">{m.cell_count} cells</strong>
            <span className="text-[9px] text-slate-400 font-sans">{m.macro_count} Hard Macros</span>
          </div>
        </div>
      )}
    </div>
  );
}
