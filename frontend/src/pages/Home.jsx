import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePipeline } from '../context/PipelineContext';
import ChipCanvas from '../components/chip3d/ChipCanvas';
import LayerControls from '../components/chip3d/LayerControls';
import ModuleTooltip from '../components/chip3d/ModuleTooltip';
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
    wireVisibility,
    setWireVisibility,
    ppaMetrics,
    triggerPipelineSimulation,
    isSimulating
  } = usePipeline();

  return (
    <div className="space-y-6">
      {/* Enterprise Workstation Hero Banner */}
      <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50/50 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            AI-POWERED SEMICONDUCTOR DESIGN WORKSTATION
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-sans tracking-tight leading-tight">
            From RTL to an <span className="text-blue-600">optimized 3D chip</span>.
          </h1>

          <p className="text-slate-600 text-sm font-sans leading-relaxed">
            CHIPMIND AI continuously analyzes Verilog RTL, synthesizes gate-level netlists with Yosys, executes OpenROAD physical placement, parses DEF geometry into structured JSON, and constructs an interactive 3D WebGL chip model.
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

      {/* 3D Semiconductor Chip Viewport Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-2">
              <Box className="w-4 h-4 text-blue-600" />
              LIVE 3D SEMICONDUCTOR CHIP PREVIEW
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
            wireVisibility={wireVisibility}
            setWireVisibility={setWireVisibility}
          />

          <div className="h-[460px] rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm relative">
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

        {/* Selected Module Inspector Panel */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-600" />
            MODULE INSPECTOR
          </h3>

          <ModuleTooltip
            moduleData={selectedModule}
            onClose={() => setSelectedModule(null)}
          />

          <Card title="PIPELINE STATUS SUMMARY">
            <div className="space-y-2 font-mono text-xs text-slate-700">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Target Tech:</span>
                <span className="text-blue-700 font-bold">SkyWater 130nm</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Standard Cells:</span>
                <span className="text-slate-900 font-bold">916 gates</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Net Count:</span>
                <span className="text-slate-900 font-bold">1,042 nets</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">DEF Export:</span>
                <span className="text-emerald-700 font-bold">ALU_OPTIMIZED.def</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
