import React from 'react';

export default function StatusIndicator({ status = 'ACTIVE', label = 'AI Engine Active' }) {
  const statusColors = {
    ACTIVE: 'bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]',
    OPTIMIZING: 'bg-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.8)]',
    BUSY: 'bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.8)]',
    OFFLINE: 'bg-slate-500',
  };

  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/80 px-3 py-1 text-xs font-mono text-slate-300">
      <span className="relative flex h-2 w-2">
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${statusColors[status] || statusColors.ACTIVE}`} />
        <span className={`relative inline-flex h-2 w-2 rounded-full ${statusColors[status] || statusColors.ACTIVE}`} />
      </span>
      <span>{label}</span>
    </div>
  );
}
