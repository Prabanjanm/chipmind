import React from 'react';
import OpenRoad3DChipCanvas from './OpenRoad3DChipCanvas';
import { ArrowLeftRight } from 'lucide-react';

export default function ChipComparisonView({
  beforeChipData,
  afterChipData,
  selectedModule,
  onSelectModule,
  viewMode,
  showCriticalPath,
  showCongestion,
  cameraPreset,
  selectedLayer = 'all',
  explodedView = false
}) {
  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between font-mono text-xs">
        <div className="flex items-center gap-2 text-blue-700 font-bold">
          <ArrowLeftRight className="w-4 h-4 text-blue-600" />
          <span>SYNCHRONIZED DUAL 3D OPENROAD CHIP WORKSTATION</span>
        </div>
        <div className="text-slate-600 text-[11px]">
          Compare baseline OpenROAD DEF layout vs AI-Pipelined 3D physical layout
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[560px]">
        {/* Left: Baseline OpenROAD 3D Viewport */}
        <div className="flex flex-col h-full rounded-xl overflow-hidden border border-slate-200 bg-white relative shadow-sm">
          <div className="h-9 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between font-mono text-xs z-10">
            <span className="flex items-center gap-2 font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              BASELINE OPENROAD 3D CHIP
            </span>
            <span className="text-[11px] text-rose-700 font-bold">Area: 10,200 µm² • Delay: 7.8ns</span>
          </div>

          <div className="flex-1 relative">
            <OpenRoad3DChipCanvas
              chipData={beforeChipData}
              selectedModule={selectedModule}
              onSelectModule={onSelectModule}
              viewMode={viewMode}
              showCriticalPath={showCriticalPath}
              showCongestion={showCongestion}
              cameraPreset={cameraPreset}
              selectedLayer={selectedLayer}
              explodedView={explodedView}
            />
          </div>
        </div>

        {/* Right: AI-Optimized OpenROAD 3D Viewport */}
        <div className="flex flex-col h-full rounded-xl overflow-hidden border border-blue-300 bg-white relative shadow-sm">
          <div className="h-9 px-4 bg-blue-50 border-b border-blue-200 flex items-center justify-between font-mono text-xs z-10">
            <span className="flex items-center gap-2 font-bold text-blue-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              AI-OPTIMIZED OPENROAD 3D CHIP
            </span>
            <span className="text-[11px] text-emerald-700 font-bold">Area: 9,200 µm² • Delay: 6.1ns</span>
          </div>

          <div className="flex-1 relative">
            <OpenRoad3DChipCanvas
              chipData={afterChipData}
              selectedModule={selectedModule}
              onSelectModule={onSelectModule}
              viewMode={viewMode}
              showCriticalPath={showCriticalPath}
              showCongestion={showCongestion}
              cameraPreset={cameraPreset}
              selectedLayer={selectedLayer}
              explodedView={explodedView}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
