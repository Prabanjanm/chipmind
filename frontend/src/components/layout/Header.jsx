import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';
import { Cpu, Play, Settings, RefreshCw, X, ShieldCheck, Layers } from 'lucide-react';

export default function Header() {
  const {
    runId,
    pipelineStatus,
    aiStatus,
    design,
    isSimulating,
    simulationStepMessage,
    triggerPipelineSimulation
  } = usePipeline();

  const [showSettingsModal, setShowSettingsModal] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40 px-6 flex items-center justify-between shadow-sm">
      {/* Left Section: Active Design Badge */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-600">DESIGN:</span>
              <span className="text-sm font-bold font-mono text-blue-700 tracking-tight">{design.filename}</span>
            </div>
            <p className="text-[10px] font-mono text-slate-600">{design.targetTechnology}</p>
          </div>
        </div>

        <div className="h-6 w-[1px] bg-slate-200" />

        {/* Live Simulation Banner Message */}
        {isSimulating && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono animate-pulse">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
            <span>{simulationStepMessage}</span>
          </div>
        )}
      </div>

      {/* Right Section: Status Indicators, Run ID & Settings */}
      <div className="flex items-center gap-4">
        {/* Status Indicators */}
        <div className="hidden md:flex items-center gap-3 font-mono text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700">
            <span className="text-slate-600">RUN:</span>
            <strong className="text-blue-700 font-bold">{runId}</strong>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-600">PIPELINE:</span>
            <StatusBadge status={pipelineStatus} size="sm" />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-600">AI ENGINE:</span>
            <StatusBadge status={aiStatus} size="sm" />
          </div>
        </div>

        {/* Run Pipeline CTA */}
        <Button
          variant="primary"
          size="sm"
          icon={Play}
          loading={isSimulating}
          onClick={triggerPipelineSimulation}
        >
          {isSimulating ? 'EXECUTING...' : 'RUN PIPELINE'}
        </Button>

        {/* Settings Button */}
        <button
          onClick={() => setShowSettingsModal(true)}
          className="p-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition"
          title="Workstation Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-6 shadow-2xl relative">
            <button
              onClick={() => setShowSettingsModal(false)}
              className="absolute top-4 right-4 text-slate-600 hover:text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-600">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 font-sans">EDA Workstation Configuration</h3>
                <p className="text-xs font-mono text-slate-600">API Readiness & Environment Metadata</p>
              </div>
            </div>

            <div className="space-y-3 font-mono text-xs text-slate-700">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Target PDK:</span>
                  <strong className="text-blue-700">SkyWater 130nm (sky130_fd_sc_hd)</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Synthesis Engine:</span>
                  <strong className="text-emerald-700">Yosys 0.38 (Open-Source HLS)</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Physical Design:</span>
                  <strong className="text-emerald-700">OpenROAD 2.0 (Place & Route)</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">AI Neural Engine:</span>
                  <strong className="text-purple-700">CHIPMIND RTL-Transformer v2.4</strong>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-slate-600 mb-1">API Endpoints Base URL:</div>
                <div className="text-blue-700 font-semibold bg-white p-2 rounded border border-slate-200 truncate">
                  {import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1 (Mock Mode Active)'}
                </div>
              </div>

              <div className="flex items-center gap-2 text-emerald-700 text-xs pt-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Frontend API layer fully bound to REST & WebSocket endpoint contracts.</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setShowSettingsModal(false)}>
                Close Settings
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
