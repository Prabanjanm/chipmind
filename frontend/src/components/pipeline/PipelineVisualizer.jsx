import React, { useState } from 'react';
import StageNode from './StageNode';
import StageDetailsDrawer from './StageDetailsDrawer';
import { ArrowRight, Play, RefreshCw } from 'lucide-react';
import Button from '../common/Button';

export default function PipelineVisualizer({ stages, onTriggerRun, isSimulating }) {
  const [selectedStageId, setSelectedStageId] = useState(stages[0]?.id || null);
  const [expandedStageId, setExpandedStageId] = useState(null);

  const activeStage = stages.find((s) => s.id === (expandedStageId || selectedStageId));

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 font-sans tracking-tight uppercase">
            AUTOMATED EDA SYNTHESIS & PHYSICAL DESIGN PIPELINE
          </h3>
          <p className="text-xs font-mono text-slate-600 mt-0.5">
            RTL (<span className="text-blue-700 font-bold">ALU.v</span>) → AI Modification → Yosys → OpenROAD → DEF → DEF Parser → JSON → Three.js → <strong className="text-emerald-700 font-bold">3D CHIP</strong>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            icon={isSimulating ? RefreshCw : Play}
            loading={isSimulating}
            onClick={onTriggerRun}
          >
            {isSimulating ? 'EXECUTING PIPELINE...' : 'EXECUTE PIPELINE FLOW'}
          </Button>
        </div>
      </div>

      {/* 8-Stage Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative">
        {stages.map((stage, index) => {
          const isSelected = selectedStageId === stage.id;
          const isExpanded = expandedStageId === stage.id;
          const hasNext = index < stages.length - 1;

          return (
            <div key={stage.id} className="relative flex flex-col justify-between">
              <StageNode
                stage={stage}
                isSelected={isSelected}
                onClick={() => setSelectedStageId(stage.id)}
                isExpanded={isExpanded}
                onToggleExpand={() =>
                  setExpandedStageId(isExpanded ? null : stage.id)
                }
              />

              {hasNext && (
                <div className="hidden lg:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
                  <div className="w-6 h-6 rounded-full bg-white border border-blue-200 flex items-center justify-center shadow-sm text-blue-600">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Drawer */}
      {activeStage && (
        <StageDetailsDrawer
          stage={activeStage}
          onClose={() => {
            setExpandedStageId(null);
          }}
        />
      )}
    </div>
  );
}
