import React from 'react';
import { CheckCircle2, Loader2, AlertCircle, Clock } from 'lucide-react';

export default function StatusBadge({ status, size = 'md', showIcon = true, className = '' }) {
  const normalized = (status || '').toUpperCase();

  let colorClasses = 'bg-slate-100 text-slate-600 border-slate-200';
  let IconComponent = Clock;
  let iconClass = 'w-3.5 h-3.5';

  if (normalized.includes('COMPLETE') || normalized === 'COMPLETED' || normalized === 'READY' || normalized === 'ACTIVE') {
    colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold';
    IconComponent = CheckCircle2;
  } else if (normalized.includes('RUNNING') || normalized === 'ANALYZING' || normalized === 'PROCESSING') {
    colorClasses = 'bg-amber-50 text-amber-700 border-amber-200 font-semibold';
    IconComponent = Loader2;
    iconClass = 'w-3.5 h-3.5 animate-spin text-amber-600';
  } else if (normalized === 'FAILED' || normalized === 'ERROR') {
    colorClasses = 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
    IconComponent = AlertCircle;
  } else if (normalized === 'WAITING' || normalized === 'IDLE') {
    colorClasses = 'bg-slate-100 text-slate-600 border-slate-200';
    IconComponent = Clock;
  }

  const sizeClasses = size === 'sm' 
    ? 'text-xs px-2 py-0.5 space-x-1 font-mono tracking-tight' 
    : size === 'lg' 
    ? 'text-sm px-3.5 py-1 space-x-2 font-mono tracking-tight' 
    : 'text-xs px-2.5 py-1 space-x-1.5 font-mono tracking-tight';

  return (
    <span className={`inline-flex items-center rounded-md border ${colorClasses} ${sizeClasses} ${className}`}>
      {showIcon && <IconComponent className={iconClass} />}
      <span>{status}</span>
    </span>
  );
}
