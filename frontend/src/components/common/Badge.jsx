import React from 'react';

export default function Badge({ children, variant = 'cyan', size = 'md', className = '' }) {
  const variantStyles = {
    cyan: 'bg-cyan-950/60 text-cyan-400 border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.15)]',
    emerald: 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.15)]',
    amber: 'bg-amber-950/60 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.15)]',
    rose: 'bg-rose-950/60 text-rose-400 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.15)]',
    purple: 'bg-purple-950/60 text-purple-400 border-purple-500/30 shadow-[0_0_10px_rgba(139,92,246,0.15)]',
    slate: 'bg-slate-800/80 text-slate-300 border-slate-700',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs font-mono',
    md: 'px-2.5 py-1 text-xs font-mono font-medium',
    lg: 'px-3 py-1.5 text-sm font-mono font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${variantStyles[variant] || variantStyles.cyan} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
}
