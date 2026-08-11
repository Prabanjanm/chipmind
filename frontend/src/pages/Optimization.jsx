import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import MetricCard from '../components/common/MetricCard';
import GlassCard from '../components/common/GlassCard';
import Badge from '../components/common/Badge';
import {
  Cpu,
  Sparkles,
  Play,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  RotateCcw,
  Loader2,
  Code2,
  FileSpreadsheet
} from 'lucide-react';

export default function Optimization() {
  const {
    metrics,
    ppaHistory,
    recommendation,
    applyCurrentOptimization,
    loading
  } = useApp();

  const [isApplying, setIsApplying] = useState(false);

  const handleApplyClick = async () => {
    setIsApplying(true);
    try {
      await applyCurrentOptimization();
    } finally {
      setIsApplying(false);
    }
  };

  if (loading || !metrics) {
    return (
      <div className="flex h-96 w-full items-center justify-center font-mono text-cyan-400">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Calculate baseline vs current overall PPA improvements
  const baseline = ppaHistory[0] || { area: 11200, timing: 9.5, power: 4.2, congestion: 28 };
  const currentAreaDelta = (((metrics.area.current - baseline.area) / baseline.area) * 100).toFixed(1);
  const currentTimingDelta = (((metrics.timing.current - baseline.timing) / baseline.timing) * 100).toFixed(1);
  const currentPowerDelta = (((metrics.power.current - baseline.power) / baseline.power) * 100).toFixed(1);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="border-b border-slate-800/80 pb-4">
        <h1 className="text-2xl font-extrabold font-mono tracking-tight text-white flex items-center gap-2.5">
          <Cpu className="h-7 w-7 text-cyan-400" />
          AI Optimization Control Center
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Automated Gemini LLM RTL transformation, PPA trade-off analysis & iteration management
        </p>
      </div>

      {/* Baseline Current Metrics Bar */}
      <div className="space-y-3">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          Current PPA Metric Baseline
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Area" data={metrics.area} />
          <MetricCard title="Timing" data={metrics.timing} />
          <MetricCard title="Power" data={metrics.power} />
          <MetricCard title="Congestion" data={metrics.congestion} />
        </div>
      </div>

      {/* Main Optimization Panel: Gemini AI Recommendation & Transform Action */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Recommendation & Code Transformation Card */}
        <GlassCard glowing className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-cyan-400" />
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                Active Gemini AI RTL Transformation Strategy
              </h3>
            </div>
            <Badge variant={recommendation?.priority === 'HIGH' ? 'rose' : 'amber'}>
              Priority: {recommendation?.priority || 'HIGH'}
            </Badge>
          </div>

          {/* Detected Bottleneck */}
          <div className="rounded-xl border border-rose-950/80 bg-rose-950/20 p-4 font-mono text-xs text-rose-200 space-y-1">
            <span className="font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" /> Detected Problem:
            </span>
            <p className="font-sans text-slate-300 text-sm leading-relaxed">
              {recommendation?.problem}
            </p>
          </div>

          {/* Suggested Optimization */}
          <div className="rounded-xl border border-cyan-950/80 bg-slate-950/80 p-4 font-mono space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block">
              Suggested Transformation:
            </span>
            <h4 className="text-white text-base font-bold">
              {recommendation?.recommendation}
            </h4>
            <p className="font-sans text-slate-400 text-xs leading-relaxed border-t border-slate-900 pt-2">
              {recommendation?.reasoning}
            </p>
          </div>

          {/* Expected Improvement Metrics */}
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Expected PPA Impact:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recommendation?.expectedImpact?.map((imp, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3 font-mono ${
                    imp.positive
                      ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-950/40 text-rose-300'
                  }`}
                >
                  <span className="text-[11px] text-slate-400 uppercase block">{imp.metric} Impact</span>
                  <div className="text-xl font-extrabold flex items-center gap-1">
                    {imp.positive ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
                    {imp.change}
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{imp.note}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Code Snippet Transform Preview if available */}
          {recommendation?.codeSnippet && (
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                <Code2 className="h-3.5 w-3.5 text-cyan-400" /> Suggested Verilog RTL Transform Preview:
              </span>
              <pre className="rounded-xl border border-slate-800 bg-[#070A10] p-4 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed">
                {recommendation.codeSnippet}
              </pre>
            </div>
          )}

          {/* Action Trigger */}
          <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between gap-4">
            <span className="text-xs font-mono text-slate-400">
              Applies automated RTL AST modification and triggers Yosys/OpenROAD STA evaluation
            </span>

            <button
              onClick={handleApplyClick}
              disabled={isApplying}
              className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 px-8 py-3 font-mono text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:brightness-110 shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all cursor-pointer disabled:opacity-50"
            >
              {isApplying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-slate-950" />
                  <span>Apply Optimization</span>
                </>
              )}
            </button>
          </div>
        </GlassCard>

        {/* Right Column (4 cols): Total Net Cumulative Improvement Summary */}
        <GlassCard className="lg:col-span-4 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800/80 pb-3">
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                Cumulative PPA Improvement
              </h3>
              <p className="text-xs font-mono text-slate-400 mt-0.5">Overall change from unoptimized baseline</p>
            </div>

            <div className="space-y-3 font-mono">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Timing Path Delay:</span>
                  <span className="text-slate-500">{baseline.timing}ns → {metrics.timing.current}ns</span>
                </div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                  {currentTimingDelta}%
                </div>
                <span className="text-[11px] text-emerald-300/80">Substantial latency reduction</span>
              </div>

              <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/30 p-3.5">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Total Gate Area:</span>
                  <span className="text-slate-500">{baseline.area}µm² → {metrics.area.current}µm²</span>
                </div>
                <div className="text-2xl font-extrabold text-cyan-400 mt-1">
                  {currentAreaDelta}%
                </div>
                <span className="text-[11px] text-cyan-300/80">Area savings achieved</span>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3.5">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Power Consumption:</span>
                  <span className="text-slate-500">{baseline.power}W → {metrics.power.current}W</span>
                </div>
                <div className="text-2xl font-extrabold text-amber-400 mt-1">
                  {currentPowerDelta}%
                </div>
                <span className="text-[11px] text-amber-300/80">Dynamic switching optimization</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-[11px] font-mono text-slate-400">
            <span className="text-slate-300 font-bold block mb-1">Target PDK Engine:</span>
            SkyWater 130nm • 250 MHz Clock • 1.8V Supply
          </div>
        </GlassCard>
      </div>

      {/* Comprehensive Optimization History Table */}
      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-cyan-400" />
            Optimization Iteration History Matrix
          </h3>
          <span className="text-xs font-mono text-slate-400">
            {ppaHistory.length} Recorded Tuning Iterations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 uppercase text-[10px]">
                <th className="pb-3 font-semibold">Iteration</th>
                <th className="pb-3 font-semibold">Strategy / Transformation Applied</th>
                <th className="pb-3 font-semibold">Area (µm²)</th>
                <th className="pb-3 font-semibold">Timing (ns)</th>
                <th className="pb-3 font-semibold">Power (W)</th>
                <th className="pb-3 font-semibold">Congestion</th>
                <th className="pb-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {ppaHistory.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                  <td className="py-3 font-bold text-cyan-400">{row.iteration}</td>
                  <td className="py-3 text-slate-200 font-sans text-xs">{row.strategy}</td>
                  <td className="py-3 text-slate-300">{row.area?.toLocaleString()} µm²</td>
                  <td className="py-3 font-semibold text-emerald-400">{row.timing} ns</td>
                  <td className="py-3 text-amber-400">{row.power} W</td>
                  <td className="py-3 text-purple-400">{row.congestion}%</td>
                  <td className="py-3 text-right">
                    <Badge variant="emerald" size="sm">
                      Passed STA
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
