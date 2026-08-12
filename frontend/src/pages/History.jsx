import React, { useState } from 'react';
import { usePipeline } from '../context/PipelineContext';
import MetricCharts from '../components/charts/MetricCharts';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import { History as HistoryIcon, Clock } from 'lucide-react';

export default function History() {
  const { iterations, chipData } = usePipeline();
  const [selectedIter, setSelectedIter] = useState(iterations[iterations.length - 1]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-blue-700 font-bold">05 WORKSTATION</span>
            <span className="text-slate-300">•</span>
            <h2 className="text-base font-bold text-slate-900 font-sans tracking-tight">OPTIMIZATION ITERATION HISTORY</h2>
          </div>
          <p className="text-xs font-mono text-slate-600 mt-0.5">
            PPA improvement lineage across 6 synthesis & floorplanning optimization cycles.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-600">
          <span>TOTAL ITERATIONS:</span>
          <strong className="text-blue-700 font-bold">{iterations.length} CYCLES</strong>
        </div>
      </div>

      {/* Iterations Timeline */}
      <Card
        title="ITERATION TIMELINE & STRATEGY LINEAGE"
        icon={HistoryIcon}
      >
        <div className="space-y-3 font-mono text-xs">
          {iterations.map((iter) => {
            const isSelected = selectedIter.id === iter.id;
            return (
              <div
                key={iter.id}
                onClick={() => setSelectedIter(iter)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white border-blue-600 shadow-sm ring-1 ring-blue-500/20'
                    : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-700">
                      ITERATION {iter.iteration}
                    </span>
                    <span className="text-slate-900 font-sans font-bold text-sm">
                      {iter.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-slate-500 text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {iter.timestamp}
                    </span>
                    <StatusBadge status={iter.status} size="sm" />
                  </div>
                </div>

                <p className="text-slate-700 font-sans text-xs mb-3">
                  {iter.strategy}
                </p>

                {/* Metrics Pill Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-slate-700">
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">TIMING</span>
                    <strong className="text-blue-700">{iter.timing}</strong>
                  </div>
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">DIE AREA</span>
                    <strong className="text-slate-900">{iter.area}</strong>
                  </div>
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">POWER</span>
                    <strong className="text-purple-700">{iter.power}</strong>
                  </div>
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">CONGESTION</span>
                    <strong className="text-amber-700">{iter.congestion}</strong>
                  </div>
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">SLACK</span>
                    <strong className="text-emerald-700 font-bold">{iter.slack}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Charts */}
      <MetricCharts iterations={iterations} modules={chipData.modules} />
    </div>
  );
}
