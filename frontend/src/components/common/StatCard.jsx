import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

export default function StatCard({
  title,
  value,
  unit,
  beforeValue,
  change,
  direction = 'down',
  icon: Icon,
  className = ''
}) {
  const isPositive = direction === 'down';

  return (
    <div className={`p-4 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all ${className}`}>
      <div className="flex items-center justify-between text-xs text-slate-600 font-mono mb-2">
        <span className="uppercase tracking-wider font-semibold">{title}</span>
        {Icon && <Icon className="w-4 h-4 text-blue-600" />}
      </div>

      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold font-mono text-slate-900">{value}</span>
          {unit && <span className="text-xs font-mono text-slate-600">{unit}</span>}
        </div>

        {change && (
          <div
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold ${
              isPositive
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {direction === 'down' ? (
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
            ) : direction === 'up' ? (
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
            ) : (
              <Minus className="w-3.5 h-3.5 mr-0.5" />
            )}
            <span>{change}</span>
          </div>
        )}
      </div>

      {beforeValue && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-mono text-slate-600">
          <span>BEFORE:</span>
          <span className="line-through text-slate-600 font-semibold">{beforeValue}</span>
        </div>
      )}
    </div>
  );
}
