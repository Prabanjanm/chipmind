import React from 'react';
import ChipCanvas from './ChipCanvas';
import { ArrowLeftRight } from 'lucide-react';

export default function ChipComparisonView({
  beforeChipData,
  afterChipData,
  selectedModule,
  onSelectModule,
  viewMode,
  showCriticalPath,
  showCongestion
}) {
  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between font-mono text-xs">
        <div className="flex items-center gap-2 text-blue-700 font-bold">
          <ArrowLeftRight className="w-4 h-4 text-blue-600" />
          <span>SYNCHRONIZED DUAL 3D CHIP COMPARISON WORKSTATION</span>
        </div>
        <div className="text-slate-600 text-[11px]">
          Compare baseline unoptimized DEF vs AI-Pipelined DEF layout
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[520px]">
        {/* Left: Before Chip Canvas */}
        <div className="flex flex-col h-full rounded-xl overflow-hidden border border-slate-200 bg-white relative shadow-sm">
          <div className="h-9 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between font-mono text-xs z-10">
            <span className="flex items-center gap-2 font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              BEFORE OPTIMIZATION (BASELINE)
            </span>
            <span className="text-[11px] text-rose-700 font-bold">Area: 10,200 µm² • Timing: 7.8ns</span>
          </div>

          <div className="flex-1 relative">
            <ChipCanvas
              chipData={beforeChipData}
              selectedModule={selectedModule}
              onSelectModule={onSelectModule}
              viewMode={viewMode}
              showCriticalPath={showCriticalPath}
              showCongestion={showCongestion}
            />
          </div>
        </div>

        {/* Right: After AI-Optimized Chip Canvas */}
        <div className="flex flex-col h-full rounded-xl overflow-hidden border border-blue-300 bg-white relative shadow-sm">
          <div className="h-9 px-4 bg-blue-50 border-b border-blue-200 flex items-center justify-between font-mono text-xs z-10">
            <span className="flex items-center gap-2 font-bold text-blue-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              AFTER AI OPTIMIZATION (NEW 3D CHIP)
            </span>
            <span className="text-[11px] text-emerald-700 font-bold">Area: 9,200 µm² • Timing: 6.1ns</span>
          </div>

          <div className="flex-1 relative">
            <ChipCanvas
              chipData={afterChipData}
              selectedModule={selectedModule}
              onSelectModule={onSelectModule}
              viewMode={viewMode}
              showCriticalPath={showCriticalPath}
              showCongestion={showCongestion}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
