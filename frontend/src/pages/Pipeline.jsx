import React from 'react';
import { usePipeline } from '../context/PipelineContext';
import PipelineVisualizer from '../components/pipeline/PipelineVisualizer';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import { Network, Terminal, Cpu } from 'lucide-react';

export default function Pipeline() {
  const { stages, triggerPipelineSimulation, isSimulating, pipelineStatus } = usePipeline();

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-blue-700 font-bold">03 WORKSTATION</span>
            <span className="text-slate-300">•</span>
            <h2 className="text-base font-bold text-slate-900 font-sans tracking-tight">EDA SYNTHESIS & P&R PIPELINE</h2>
          </div>
          <p className="text-xs font-mono text-slate-600 mt-0.5">
            Full automated transformation: RTL → AI → Yosys → OpenROAD → DEF → DEF Parser → JSON → Three.js → 3D CHIP
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-600">STATUS:</span>
          <StatusBadge status={pipelineStatus} size="md" />
        </div>
      </div>

      {/* Main 8-Stage Interactive Diagram */}
      <PipelineVisualizer
        stages={stages}
        onTriggerRun={triggerPipelineSimulation}
        isSimulating={isSimulating}
      />

      {/* Tech Specifications Footer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="SYNTHESIS ENGINE" subtitle="Yosys Open-Source HLS" icon={Cpu}>
          <div className="space-y-2 font-mono text-xs text-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">Library:</span>
              <span className="text-blue-700 font-bold">sky130_fd_sc_hd</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cell Count:</span>
              <span className="text-slate-900 font-bold">916 gates</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Optimizations:</span>
              <span className="text-emerald-700 font-bold">De-cloning, Area mapping</span>
            </div>
          </div>
        </Card>

        <Card title="PHYSICAL DESIGN" subtitle="OpenROAD 2.0 P&R Engine" icon={Network}>
          <div className="space-y-2 font-mono text-xs text-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">Die Grid:</span>
              <span className="text-blue-700 font-bold">100 x 100 µm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Max CTS Skew:</span>
              <span className="text-slate-900 font-bold">42 ps</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">DRC Violations:</span>
              <span className="text-emerald-700 font-bold">0 errors</span>
            </div>
          </div>
        </Card>

        <Card title="3D MESH GENERATION" subtitle="CHIPMIND DEF-JSON Extractor" icon={Terminal}>
          <div className="space-y-2 font-mono text-xs text-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">DEF Export:</span>
              <span className="text-blue-700 font-bold">ALU_OPTIMIZED.def</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Modules Extruded:</span>
              <span className="text-slate-900 font-bold">8 3D blocks</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">WebGL Renderer:</span>
              <span className="text-emerald-700 font-bold">Three.js / R3F</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
