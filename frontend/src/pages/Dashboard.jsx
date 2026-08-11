import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import MetricCard from '../components/common/MetricCard';
import GlassCard from '../components/common/GlassCard';
import Badge from '../components/common/Badge';
import PPAChart from '../components/charts/PPAChart';
import FloorplanViewer from '../components/visualization/FloorplanViewer';
import {
  Sparkles,
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  Activity,
  Layers,
  Zap,
  Cpu,
  Eye,
  RefreshCw
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    metrics,
    ppaHistory,
    optimizationRuns,
    aiStatus,
    recommendation,
    applyCurrentOptimization,
    loading
  } = useApp();

  if (loading || !metrics) {
    return (
      <div className="flex h-96 w-full items-center justify-center font-mono text-cyan-400">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin" />
          <span>Loading CHIPMIND EDA Engine Data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold font-mono tracking-tight text-white flex items-center gap-2.5">
            <Cpu className="h-7 w-7 text-cyan-400" />
            Engineering Optimization Control Center
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Real-time PPA metrics, agent activity stream & Gemini automated RTL transformation feed
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <button
            onClick={() => navigate('/upload')}
            className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-700 px-4 py-2 text-slate-200 hover:border-cyan-500 hover:text-cyan-400 transition-all shadow-md"
          >
            <Layers className="h-4 w-4 text-cyan-400" />
            <span>Upload New RTL</span>
          </button>
          <button
            onClick={() => navigate('/optimization')}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 font-bold text-slate-950 hover:opacity-90 shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all"
          >
            <Sparkles className="h-4 w-4" />
            <span>AI Studio</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Area" data={metrics.area} />
        <MetricCard title="Timing" data={metrics.timing} />
        <MetricCard title="Power" data={metrics.power} />
        <MetricCard title="Congestion" data={metrics.congestion} />
      </div>

      {/* Main Grid Section: AI Status & Gemini Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): AI Optimization Status Panel */}
        <GlassCard className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-cyan-400 animate-pulse" />
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                AI Optimization Status
              </h3>
            </div>
            <Badge variant="emerald" size="sm">
              Iter {aiStatus?.iteration || 4} Active
            </Badge>
          </div>

          {/* Current Iteration & Progress */}
          <div className="rounded-xl bg-slate-950/80 border border-slate-800/80 p-3.5 space-y-3 font-mono">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Current Agent:</span>
              <span className="text-cyan-400 font-semibold truncate max-w-[200px]">
                {aiStatus?.activeAgent || 'Gemini RTL Agent'}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Optimization Pass Progress</span>
                <span className="text-emerald-400 font-bold">{aiStatus?.progressPercent || 78}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${aiStatus?.progressPercent || 78}%` }}
                />
              </div>
            </div>
          </div>

          {/* Live Agent Activity Log Feed */}
          <div>
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Agent Activity Stream
            </h4>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {aiStatus?.agentActivity?.map((log, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-800/60 bg-slate-950/50 p-2.5 text-xs font-mono"
                >
                  {log.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />}
                  {log.status === 'warning' && <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />}
                  {log.status === 'in_progress' && <Clock className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5 animate-spin" />}

                  <div className="flex-1 space-y-0.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-200">{log.agent}</span>
                      <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                    </div>
                    <p className="text-slate-400 font-sans text-[11px] leading-snug">{log.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Right Column (7 cols): Gemini Recommendation Panel */}
        <GlassCard glowing className="lg:col-span-7 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-400" />
                <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                  Gemini Optimization Recommendation
                </h3>
              </div>
              <Badge variant={recommendation?.priority === 'HIGH' ? 'rose' : 'amber'} size="sm">
                Priority: {recommendation?.priority || 'HIGH'}
              </Badge>
            </div>

            {/* Problem & Recommendation Breakdown */}
            <div className="space-y-3 font-mono text-xs">
              <div className="rounded-xl border border-rose-950/80 bg-rose-950/30 p-3.5 text-rose-200">
                <span className="font-bold uppercase tracking-wide text-rose-400 block mb-1">
                  ⚠️ Detected Bottleneck:
                </span>
                <p className="font-sans text-slate-300 text-xs leading-relaxed">
                  {recommendation?.problem}
                </p>
              </div>

              <div className="rounded-xl border border-cyan-950/80 bg-slate-950/80 p-3.5 space-y-2">
                <span className="font-bold uppercase tracking-wide text-cyan-400 block">
                  💡 Gemini Recommended Transformation:
                </span>
                <p className="text-white font-semibold text-sm">
                  {recommendation?.recommendation}
                </p>
                <p className="font-sans text-slate-400 text-xs leading-relaxed border-t border-slate-800/80 pt-2">
                  {recommendation?.reasoning}
                </p>
              </div>

              {/* Expected Impact Badges */}
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-400 block mb-2 font-bold">
                  Expected Impact Metrics:
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {recommendation?.expectedImpact?.map((imp, i) => (
                    <div
                      key={i}
                      className={`rounded-lg border p-2.5 text-center font-mono ${
                        imp.positive
                          ? 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300'
                          : 'border-rose-500/30 bg-rose-950/40 text-rose-300'
                      }`}
                    >
                      <span className="text-[10px] text-slate-400 block">{imp.metric}</span>
                      <span className="text-base font-extrabold">{imp.change}</span>
                      <span className="text-[10px] block opacity-80 mt-0.5">{imp.note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="border-t border-slate-800/80 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs font-mono text-slate-400 truncate max-w-sm">
              <span className="text-slate-500">Action:</span> {recommendation?.suggestedAction}
            </div>

            <button
              onClick={applyCurrentOptimization}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 px-6 py-2.5 font-mono text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:brightness-110 shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all cursor-pointer"
            >
              <Play className="h-4 w-4 fill-slate-950" />
              <span>Apply Optimization</span>
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Optimization Progress Timeline */}
      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            Optimization Iteration Pipeline
          </h3>
          <span className="text-xs font-mono text-slate-400">
            Total Iterations: {ppaHistory.length}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
          {ppaHistory.map((item, idx) => (
            <React.Fragment key={idx}>
              <div className="flex-1 min-w-[170px] rounded-xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-xs space-y-2 hover:border-cyan-500/50 transition-all">
                <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                  <span className="font-bold text-cyan-400">{item.iteration}</span>
                  <Badge variant="slate" size="sm">Passed</Badge>
                </div>
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-500">Area:</span>
                    <span>{item.area} µm²</span>
                  </div>
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span className="text-slate-500">Timing:</span>
                    <span>{item.timing} ns</span>
                  </div>
                  <div className="flex justify-between text-amber-400">
                    <span className="text-slate-500">Power:</span>
                    <span>{item.power} W</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 truncate pt-1 border-t border-slate-900">
                  {item.strategy}
                </p>
              </div>

              {idx < ppaHistory.length - 1 && (
                <ArrowRight className="h-4 w-4 text-slate-600 shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </GlassCard>

      {/* PPA Charts Grid */}
      <PPAChart data={ppaHistory} />

      {/* Floorplan Preview Widget & Recent Optimization Runs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Floorplan Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="h-4 w-4 text-cyan-400" />
              Die Floorplan Preview
            </h3>
            <button
              onClick={() => navigate('/chip-visualization')}
              className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1"
            >
              Full Interactive View <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <FloorplanViewer compact />
        </div>

        {/* Recent Optimization Runs (7 cols) */}
        <GlassCard className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" />
              Recent Optimization Runs
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Showing {optimizationRuns.length} runs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 uppercase text-[10px]">
                  <th className="pb-2 font-semibold">Run ID</th>
                  <th className="pb-2 font-semibold">Design Name</th>
                  <th className="pb-2 font-semibold">Strategy</th>
                  <th className="pb-2 font-semibold">PPA Impr.</th>
                  <th className="pb-2 font-semibold">Status</th>
                  <th className="pb-2 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {optimizationRuns.map((run, i) => (
                  <tr key={i} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-2.5 font-bold text-cyan-400">{run.runId}</td>
                    <td className="py-2.5 text-slate-200">{run.designName}</td>
                    <td className="py-2.5 text-slate-400 truncate max-w-[140px]">{run.strategy}</td>
                    <td className="py-2.5 font-bold text-emerald-400">{run.ppaImprovement}</td>
                    <td className="py-2.5">
                      <Badge
                        variant={run.status === 'Completed' ? 'emerald' : 'cyan'}
                        size="sm"
                      >
                        {run.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => navigate('/optimization')}
                        className="inline-flex items-center gap-1 rounded bg-slate-900 border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-colors"
                      >
                        <Eye className="h-3 w-3" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
