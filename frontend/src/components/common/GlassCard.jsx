import React from 'react';

export default function GlassCard({ children, className = '', hover = false, glowing = false, ...props }) {
  return (
    <div
      className={`
        relative rounded-xl border p-5 backdrop-blur-md transition-all duration-200
        ${glowing 
          ? 'border-cyan-500/40 bg-slate-900/80 shadow-[0_0_20px_rgba(0,240,255,0.15)]' 
          : 'border-slate-800/80 bg-slate-900/60 shadow-lg'}
        ${hover ? 'hover:border-slate-700 hover:bg-slate-900/80 hover:shadow-cyan-950/20' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
