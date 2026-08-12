import React, { useState } from 'react';
import { usePipeline } from '../context/PipelineContext';
import OpenRoad3DChipCanvas from '../components/chip3d/OpenRoad3DChipCanvas';
import LayerControls from '../components/chip3d/LayerControls';
import ChipComparisonView from '../components/chip3d/ChipComparisonView';
import PPAMetrics from '../components/metrics/PPAMetrics';
import ComparisonCard from '../components/metrics/ComparisonCard';
import Button from '../components/common/Button';
import { ArrowLeftRight } from 'lucide-react';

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
    ppaMetrics
  } = usePipeline();

  const [cameraPreset, setCameraPreset] = useState('ISOMETRIC');
  const [resetTrigger, setResetTrigger] = useState(0);
  const [visibleLayers, setVisibleLayers] = useState({ m1: true, m2: true, m3: true, via: true });
  const [selectedLayer, setSelectedLayer] = useState('all');
  const [explodedView, setExplodedView] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-blue-700 font-bold">04 WORKSTATION</span>
            <span className="text-slate-300">•</span>
            <h2 className="text-base font-bold text-slate-900 font-sans tracking-tight">3D CHIP VISUAL EXPLORATION</h2>
          </div>
          <p className="text-xs font-mono text-slate-600 mt-0.5">
            Explore the complete 3D chip structure: Zoom in to visually inspect M1, M2, M3, and VIA layers.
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

      {/* Simplified 4-Layer Controls & 3D Camera Controls Toolbar */}
      <LayerControls
        viewMode={viewMode}
        setViewMode={setViewMode}
        showCriticalPath={showCriticalPath}
        setShowCriticalPath={setShowCriticalPath}
        showCongestion={showCongestion}
        setShowCongestion={setShowCongestion}
        cameraPreset={cameraPreset}
        setCameraPreset={setCameraPreset}
        selectedLayer={selectedLayer}
        setSelectedLayer={setSelectedLayer}
        explodedView={explodedView}
        setExplodedView={setExplodedView}
        visibleLayers={visibleLayers}
        setVisibleLayers={setVisibleLayers}
        onResetView={() => setResetTrigger((r) => r + 1)}
      />

      {comparisonMode ? (
        <ChipComparisonView
          beforeChipData={beforeChipData}
          afterChipData={chipData}
          selectedModule={selectedModule}
          onSelectModule={setSelectedModule}
          viewMode={viewMode}
          showCriticalPath={showCriticalPath}
          showCongestion={showCongestion}
          cameraPreset={cameraPreset}
          selectedLayer={selectedLayer}
          explodedView={explodedView}
        />
      ) : (
        <div className="w-full space-y-4">
          <div className="h-[680px] rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-sm relative">
            {/* HUD Specs Overlay */}
            <div className="absolute top-4 left-4 z-10 pointer-events-none font-mono text-xs text-slate-300 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 shadow-sm backdrop-blur-md">
              <div>DESIGN: <strong className="text-blue-400 font-bold">alu_32bit_top_opt</strong></div>
              <div>VIEW MODE: <strong className="text-emerald-400 uppercase font-bold">{viewMode}</strong></div>
              <div>CAMERA PRESET: <strong className="text-blue-400 uppercase font-bold">{cameraPreset}</strong></div>
              <div>CRITICAL PATH: <strong className={showCriticalPath ? 'text-rose-400 font-bold' : 'text-slate-500'}>{showCriticalPath ? 'ON' : 'OFF'}</strong></div>
            </div>

            <OpenRoad3DChipCanvas
              chipData={chipData}
              selectedModule={selectedModule}
              onSelectModule={setSelectedModule}
              viewMode={viewMode}
              showCriticalPath={showCriticalPath}
              showCongestion={showCongestion}
              cameraPreset={cameraPreset}
              resetTrigger={resetTrigger}
              visibleLayers={visibleLayers}
              selectedLayer={selectedLayer}
              explodedView={explodedView}
            />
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
