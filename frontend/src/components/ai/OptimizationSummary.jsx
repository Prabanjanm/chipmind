import React from 'react';
import { Zap, Clock, Maximize2, Activity, Cpu } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';

export default function OptimizationSummary({
  impact,
  onApplyOptimization,
  isApplied = false,
  isApplying = false
}) {
  if (!impact) return null;

  return (
    <Card
      title="EXPECTED PPA IMPACT"
      subtitle="AI Synthesis Predictive Model"
      icon={Zap}
      className="h-full"
    >
      <div className="space-y-5">
        {/* Expected Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
          {/* Timing Metric */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between text-slate-600">
              <span className="flex items-center gap-1.5 text-blue-700 font-bold">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                TIMING
              </span>
              <span className="text-emerald-700 font-bold px-1.5 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-[11px]">
                {impact.timing.change}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900 font-mono">
              {impact.timing.value}
            </div>
            <div className="text-[10px] text-slate-500 font-sans">
              Reduced from {impact.timing.rawBefore}ns setup delay.
            </div>
          </div>

          {/* Area Metric */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between text-slate-600">
              <span className="flex items-center gap-1.5 text-blue-700 font-bold">
                <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                AREA
              </span>
              <span className="text-emerald-700 font-bold px-1.5 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-[11px]">
                {impact.area.change}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900 font-mono">
              {impact.area.value}
            </div>
            <div className="text-[10px] text-slate-500 font-sans">
              Down from {impact.area.rawBefore} µm² die area.
            </div>
          </div>

          {/* Power Metric */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between text-slate-600">
              <span className="flex items-center gap-1.5 text-purple-700 font-bold">
                <Zap className="w-3.5 h-3.5 text-purple-600" />
                POWER
              </span>
              <span className="text-emerald-700 font-bold px-1.5 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-[11px]">
                {impact.power.change}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900 font-mono">
              {impact.power.value}
            </div>
            <div className="text-[10px] text-slate-500 font-sans">
              Dynamic switching power savings.
            </div>
          </div>

          {/* Congestion Metric */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between text-slate-600">
              <span className="flex items-center gap-1.5 text-amber-700 font-bold">
                <Activity className="w-3.5 h-3.5 text-amber-600" />
                CONGESTION
              </span>
              <span className="text-emerald-700 font-bold px-1.5 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-[11px]">
                {impact.congestion.change}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900 font-mono">
              {impact.congestion.value}
            </div>
            <div className="text-[10px] text-slate-500 font-sans">
              Relieved routing track hot-spots.
            </div>
          </div>
        </div>

        {/* Apply CTA Card */}
        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 font-sans">Apply Transformation</h4>
              <p className="text-xs text-slate-600 font-sans">
                {isApplied
                  ? '✓ RTL optimization applied. Pipeline ready.'
                  : 'Synthesize optimized Verilog & propagate to EDA flow.'}
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            loading={isApplying}
            onClick={onApplyOptimization}
          >
            {isApplying
              ? 'AI MODIFYING RTL...'
              : isApplied
              ? '✓ RTL OPTIMIZATION GENERATED'
              : 'APPLY AI OPTIMIZATION'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
