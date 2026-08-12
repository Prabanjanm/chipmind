import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePipeline } from '../context/PipelineContext';
import OpenRoad3DChipCanvas from '../components/chip3d/OpenRoad3DChipCanvas';
import LayerControls from '../components/chip3d/LayerControls';
import ChipInfoPanel from '../components/chip3d/ChipInfoPanel';
import PPAMetrics from '../components/metrics/PPAMetrics';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import {
  Sparkles,
  ArrowRight,
  Play,
  Box,
  Cpu
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const {
    runId,
    pipelineStatus,
    stages,
    chipData,
    selectedModule,
    setSelectedModule,
    viewMode,
    setViewMode,
    showCriticalPath,
    setShowCriticalPath,
    showCongestion,
    setShowCongestion,
    ppaMetrics,
    triggerPipelineSimulation,
    isSimulating
  } = usePipeline();

  const [cameraPreset, setCameraPreset] = useState('ISOMETRIC');
  const [resetTrigger, setResetTrigger] = useState(0);
  const [visibleLayers, setVisibleLayers] = useState({ m1: true, m2: true, m3: true, via: true });
  const [selectedLayer, setSelectedLayer] = useState('all');
  const [explodedView, setExplodedView] = useState(false);

  return (
    <div className="space-y-6">
      {/* Enterprise Workstation Hero Banner */}
      <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50/50 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            OPENROAD 3D PHYSICAL DESIGN WORKSTATION
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-sans tracking-tight leading-tight">
            From Verilog RTL to <span className="text-blue-600">3D OpenROAD Physical Chip</span>.
          </h1>

          <p className="text-slate-600 text-sm font-sans leading-relaxed">
            CHIPMIND AI continuously analyzes Verilog RTL, synthesizes gate-level netlists with Yosys/ABC, executes OpenROAD place & route physical implementation, and constructs a 3D physical WebGL chip rendering stacked metal layers (Met1–Met3), vertical vias, power grid rings, and 3D critical timing paths.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              icon={ArrowRight}
              onClick={() => navigate('/design')}
            >
              START DESIGN WORKFLOW (ALU.v)
            </Button>
            <Button
              variant="outline"
              size="lg"
              icon={Play}
              loading={isSimulating}
              onClick={triggerPipelineSimulation}
            >
              RUN PIPELINE SIMULATION
            </Button>
          </div>
        </div>
      </div>

      {/* Active Pipeline Horizontal Overview Bar */}
      <Card
        title="ACTIVE TRANSFORMATION PIPELINE"
        subtitle={`Current Run: ${runId}`}
        badge={<StatusBadge status={pipelineStatus} size="sm" />}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs overflow-x-auto py-1">
          {stages.map((st, idx) => (
            <React.Fragment key={st.id}>
              <div
                onClick={() => navigate('/pipeline')}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 cursor-pointer transition"
              >
                <span className="text-[10px] text-slate-500">{st.number}</span>
                <span className="font-bold text-slate-900">{st.name}</span>
                <StatusBadge status={st.status} size="sm" showIcon={false} />
              </div>
              {idx < stages.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
              )}
            </React.Fragment>
          ))}
        </div>
      </Card>

      {/* Core PPA Metrics */}
      <PPAMetrics metrics={ppaMetrics} />

      {/* Dashboard 3D Semiconductor Chip Viewport Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-2">
              <Box className="w-4 h-4 text-blue-600" />
              3D OPENROAD PHYSICAL CHIP WORKSTATION
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/chip3d')}
            >
              OPEN FULL 3D WORKSTATION
            </Button>
          </div>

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

          <div className="h-[520px] rounded-xl border border-slate-200 bg-slate-950 overflow-hidden shadow-sm relative">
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

        {/* Selected Object & OpenROAD CAD Info Inspector Side Panel */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-600" />
            OPENROAD CAD INSPECTOR
          </h3>

          <ChipInfoPanel
            selectedCell={selectedModule}
          />

          <Card title="DEF FILE SPECIFICATIONS">
            <div className="space-y-2 font-mono text-xs text-slate-700">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">DEF Version:</span>
                <span className="text-blue-700 font-bold">5.8</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Die Bounds:</span>
                <span className="text-slate-900 font-bold">(0 0) (100 100) µm</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Stacked Layers:</span>
                <span className="text-slate-900 font-bold">M1, M2, M3 (with Vias)</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Placement Rows:</span>
                <span className="text-emerald-700 font-bold">24 Rows (3.4µm pitch)</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
