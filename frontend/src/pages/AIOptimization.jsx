import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePipeline } from '../context/PipelineContext';
import RTLViewer from '../components/rtl/RTLViewer';
import AIAnalysisCard from '../components/ai/AIAnalysisCard';
import OptimizationSummary from '../components/ai/OptimizationSummary';
import Button from '../components/common/Button';
import { aiAnalysisData } from '../data/mockData';
import { ArrowRight, Code2 } from 'lucide-react';

export default function AIOptimization() {
  const navigate = useNavigate();
  const {
    design,
    optimizedDesign,
    triggerPipelineSimulation,
    isSimulating
  } = usePipeline();

  const [isApplied, setIsApplied] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState('baseline');

  const handleApplyOptimization = async () => {
    setIsApplied(true);
    await triggerPipelineSimulation();
    navigate('/chip3d');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-blue-700 font-bold">02 WORKSTATION</span>
            <span className="text-slate-300">•</span>
            <h2 className="text-base font-bold text-slate-900 font-sans tracking-tight">AI OPTIMIZATION ANALYZER</h2>
          </div>
          <p className="text-xs font-mono text-slate-600 mt-0.5">
            Neural static timing analysis (STA) & automated Radix-4 Booth pipeline rewriting.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            icon={Code2}
            onClick={() => navigate('/design')}
          >
            EDIT RTL DESIGN
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={ArrowRight}
            loading={isSimulating}
            onClick={() => navigate('/pipeline')}
          >
            VIEW EDA PIPELINE
          </Button>
        </div>
      </div>

      {/* 3-Column Engineering Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between font-mono text-xs">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-blue-600" />
              VERILOG RTL CODE
            </h3>

            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => setActiveCodeTab('baseline')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition ${
                  activeCodeTab === 'baseline'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Baseline
              </button>
              <button
                onClick={() => setActiveCodeTab('optimized')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition ${
                  activeCodeTab === 'optimized'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                AI Pipelined
              </button>
            </div>
          </div>

          <RTLViewer
            code={activeCodeTab === 'baseline' ? design.code : optimizedDesign.code}
            filename={activeCodeTab === 'baseline' ? design.filename : optimizedDesign.filename}
            moduleName={activeCodeTab === 'baseline' ? design.moduleName : optimizedDesign.moduleName}
            className="h-[540px]"
          />
        </div>

        {/* CENTER COLUMN */}
        <div className="lg:col-span-4">
          <AIAnalysisCard analysis={aiAnalysisData} />
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4">
          <OptimizationSummary
            impact={aiAnalysisData.expectedImpact}
            onApplyOptimization={handleApplyOptimization}
            isApplied={isApplied}
            isApplying={isSimulating}
          />
        </div>
      </div>
    </div>
  );
}
