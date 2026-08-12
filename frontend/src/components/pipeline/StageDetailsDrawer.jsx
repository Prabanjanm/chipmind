import React from 'react';
import { Terminal, X } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';

export default function StageDetailsDrawer({ stage, onClose }) {
  if (!stage) return null;

  return (
    <Card
      title={`STAGE ${stage.number}: ${stage.name}`}
      subtitle={`${stage.subtitle} (${stage.tool})`}
      icon={Terminal}
      badge={<StatusBadge status={stage.status} size="sm" />}
      action={
        onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        )
      }
      className="mt-4"
    >
      <div className="space-y-4 font-mono text-xs">
        <p className="text-slate-700 font-sans text-xs">{stage.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
          <div>
            <span className="block text-[10px] text-slate-500">INPUT FILE:</span>
            <strong className="text-blue-700">{stage.inputFile}</strong>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500">OUTPUT FILE:</span>
            <strong className="text-emerald-700">{stage.outputFile}</strong>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500">STAGE DURATION:</span>
            <strong className="text-slate-900">{stage.duration}</strong>
          </div>
          <div>
            <span className="block text-[10px] text-slate-500">PROGRESS:</span>
            <strong className="text-slate-900">{stage.progress}%</strong>
          </div>
        </div>

        {/* Console Log Output */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-slate-600 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5 text-blue-700 font-bold">
              <Terminal className="w-3.5 h-3.5 text-blue-600" />
              STAGE CONSOLE EXECUTION LOGS
            </span>
            <span>UTF-8</span>
          </div>

          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 max-h-56 overflow-y-auto font-mono text-[11px] space-y-1">
            {stage.logs && stage.logs.map((log, idx) => (
              <div
                key={idx}
                className={
                  log.includes('[SUCCESS]')
                    ? 'text-emerald-400 font-semibold'
                    : log.includes('[INFO]')
                    ? 'text-blue-300'
                    : log.includes('[AI]')
                    ? 'text-purple-300'
                    : log.includes('[YOSYS]')
                    ? 'text-amber-300'
                    : log.includes('[OPENROAD]')
                    ? 'text-cyan-300'
                    : 'text-slate-300'
                }
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
