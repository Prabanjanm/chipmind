import React from 'react';
import { usePipeline } from '../context/PipelineContext';
import ChipCanvas from '../components/chip3d/ChipCanvas';
import LayerControls from '../components/chip3d/LayerControls';
import ModuleTooltip from '../components/chip3d/ModuleTooltip';
import ChipComparisonView from '../components/chip3d/ChipComparisonView';
import PPAMetrics from '../components/metrics/PPAMetrics';
import ComparisonCard from '../components/metrics/ComparisonCard';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { ArrowLeftRight, Activity } from 'lucide-react';

export default function Chip3D() {
  const {
    chipData,
    beforeChipData,
    selectedModule,
    setSelectedModule,
    viewMode,
    setViewMode,
    showCriticalPath,
    setShowCriticalPath,
    showCongestion,
    setShowCongestion,
    comparisonMode,
    setComparisonMode,
    wireVisibility,
    setWireVisibility,
    ppaMetrics
  } = usePipeline();

  return (
    <div className="space-y-6">
      {/* Page Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-blue-700 font-bold">04 WORKSTATION</span>
            <span className="text-slate-300">•</span>
            <h2 className="text-base font-bold text-slate-900 font-sans tracking-tight">3D SEMICONDUCTOR CHIP VISUALIZATION</h2>
          </div>
          <p className="text-xs font-mono text-slate-600 mt-0.5">
            Interactive Three.js WebGL rendering of DEF geometry, routing tracks & timing path.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant={comparisonMode ? 'primary' : 'outline'}
            size="md"
            icon={ArrowLeftRight}
            onClick={() => setComparisonMode(!comparisonMode)}
          >
            {comparisonMode ? 'EXIT COMPARISON' : 'BEFORE / AFTER COMPARISON'}
          </Button>
        </div>
      </div>

      {/* Layer Controls Toolbar */}
      <LayerControls
        viewMode={viewMode}
        setViewMode={setViewMode}
        showCriticalPath={showCriticalPath}
        setShowCriticalPath={setShowCriticalPath}
        showCongestion={showCongestion}
        setShowCongestion={setShowCongestion}
        wireVisibility={wireVisibility}
        setWireVisibility={setWireVisibility}
      />

      {/* Main 3D Canvas / Dual Comparison Workspace */}
      {comparisonMode ? (
        <ChipComparisonView
          beforeChipData={beforeChipData}
          afterChipData={chipData}
          selectedModule={selectedModule}
          onSelectModule={setSelectedModule}
          viewMode={viewMode}
          showCriticalPath={showCriticalPath}
          showCongestion={showCongestion}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main 3D Canvas (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="h-[560px] rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm relative">
              {/* HUD Overlay */}
              <div className="absolute top-4 left-4 z-10 pointer-events-none font-mono text-xs text-slate-700 bg-white/90 p-2.5 rounded-lg border border-slate-200 shadow-sm backdrop-blur-md">
                <div>CHIP: <strong className="text-blue-700 font-bold">ALU 32-BIT (SKY130)</strong></div>
                <div>VIEW MODE: <strong className="text-emerald-700 uppercase font-bold">{viewMode}</strong></div>
                <div>CRITICAL PATH: <strong className={showCriticalPath ? 'text-rose-700 font-bold' : 'text-slate-500'}>{showCriticalPath ? 'ON' : 'OFF'}</strong></div>
              </div>

              <ChipCanvas
                chipData={chipData}
                selectedModule={selectedModule}
                onSelectModule={setSelectedModule}
                viewMode={viewMode}
                showCriticalPath={showCriticalPath}
                showCongestion={showCongestion}
                wireVisibility={wireVisibility}
              />
            </div>
          </div>

          {/* Module Inspector & PPA Side Panel */}
          <div className="lg:col-span-4 space-y-6">
            <ModuleTooltip
              moduleData={selectedModule}
              onClose={() => setSelectedModule(null)}
            />

            {showCriticalPath && (
              <Card title="CRITICAL TIMING PATH" icon={Activity}>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Total Path Delay:</span>
                    <strong className="text-rose-700 font-bold">{chipData.criticalPath?.delay}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Timing Slack:</span>
                    <strong className="text-emerald-700 font-bold">{chipData.criticalPath?.slack}</strong>
                  </div>
                  <div className="pt-2 text-[10px] text-slate-600 space-y-1">
                    <div className="font-semibold text-slate-800 mb-1">SIGNAL WAYPOINTS:</div>
                    {chipData.criticalPath?.waypoints?.map((wp, i) => (
                      <div key={i} className="flex items-center gap-1 text-slate-800">
                        <span className="text-blue-700 font-bold">{i + 1}.</span>
                        <span>{wp.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* PPA Metrics & Delta Comparison Section */}
      <div className="space-y-6 pt-2">
        <PPAMetrics metrics={ppaMetrics} />
        <ComparisonCard summary={ppaMetrics.summary} />
      </div>
    </div>
  );
}
