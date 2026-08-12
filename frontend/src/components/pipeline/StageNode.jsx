import React from 'react';
import StatusBadge from '../common/StatusBadge';
import { ChevronDown, FileText, Clock } from 'lucide-react';

export default function StageNode({ stage, isActive, isSelected, onClick, onToggleExpand, isExpanded }) {
  const isRunning = stage.status === 'RUNNING';
  const isCompleted = stage.status === 'COMPLETED';

  return (
    <div
      onClick={onClick}
      className={`relative rounded-xl border p-4 transition-all cursor-pointer select-none font-mono ${
        isRunning
          ? 'bg-amber-50/60 border-amber-300 shadow-md animate-pulse'
          : isSelected
          ? 'bg-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
          : isCompleted
          ? 'bg-white border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-md'
          : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300'
      }`}
    >
      {/* Top Bar: Stage Number & Status Badge */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-xs font-bold text-slate-500 font-mono">
          STAGE {stage.number}
        </span>
        <StatusBadge status={stage.status} size="sm" />
      </div>

      {/* Main Stage Title */}
      <div className="mb-3">
        <h4 className="text-sm font-bold text-slate-900 font-sans tracking-tight">
          {stage.name}
        </h4>
        <p className="text-[11px] text-blue-700 font-mono tracking-tight font-semibold">
          {stage.subtitle} • <span className="text-slate-600 font-normal">{stage.tool}</span>
        </p>
      </div>

      {/* File Specs */}
      <div className="space-y-1 text-[10px] text-slate-600 mb-3 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span>IN:</span>
          <span className="text-slate-800 font-semibold">{stage.inputFile}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>OUT:</span>
          <span className="text-blue-700 font-semibold">{stage.outputFile}</span>
        </div>
      </div>

      {/* Duration & Progress Bar */}
      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-[10px] text-slate-600 font-mono">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            {stage.duration}
          </span>
          <strong className="text-slate-800">{stage.progress}%</strong>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              isRunning
                ? 'bg-amber-500'
                : isCompleted
                ? 'bg-emerald-500'
                : 'bg-slate-300'
            }`}
            style={{ width: `${stage.progress}%` }}
          />
        </div>
      </div>

      {/* Details Toggle Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleExpand && onToggleExpand();
        }}
        className="mt-3 w-full py-1 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-[10px] text-slate-600 hover:text-blue-700 font-mono font-semibold flex items-center justify-center gap-1 transition"
      >
        <FileText className="w-3 h-3" />
        <span>{isExpanded ? 'Hide Details' : 'View Logs & Spec'}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
}
