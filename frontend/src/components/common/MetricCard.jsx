import React from 'react';
import GlassCard from './GlassCard';
import { ArrowDownRight, ArrowUpRight, Minus, Cpu, Zap, Clock, Activity } from 'lucide-react';

const ICON_MAP = {
  Area: Cpu,
  Timing: Clock,
  Power: Zap,
  Congestion: Activity,
};

export default function MetricCard({ title, data, icon: CustomIcon, unit }) {
  if (!data) return null;

  const { current, previous, improvement, direction, sparkline } = data;
  const IconComponent = CustomIcon || ICON_MAP[title] || Activity;

  // Formatting numbers cleanly
  const formattedCurrent = typeof current === 'number' ? current.toLocaleString() : current;
  const formattedPrevious = typeof previous === 'number' ? previous.toLocaleString() : previous;

  // Improvement styling
  const isPositive = improvement > 0 || direction === 'down';
  const isNegative = improvement < 0;

  return (
    <GlassCard hover className="group relative overflow-hidden">
      {/* Background glowing accent gradient */}
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-500/10 blur-xl transition-all duration-300 group-hover:bg-cyan-500/20" />
      
      <div className="flex items-center justify-between pb-3">
        <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono flex items-center gap-2">
          <IconComponent className="h-4 w-4 text-cyan-400" />
          {title}
        </span>
        <span className="text-xs font-mono text-slate-500">
          Prev: {formattedPrevious} {unit || data.unit}
        </span>
      </div>

      <div className="flex items-baseline justify-between pt-1">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight text-white group-hover:text-cyan-300 transition-colors">
              {formattedCurrent}
            </span>
            <span className="text-sm font-medium text-slate-400 font-mono">
              {unit || data.unit}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-1.5 font-mono text-xs">
            <span
              className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-semibold ${
                isPositive
                  ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30'
                  : isNegative
                  ? 'bg-rose-950/80 text-rose-400 border border-rose-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isPositive ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : isNegative ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
              {Math.abs(improvement)}%
            </span>
            <span className="text-[11px] text-slate-400">vs baseline</span>
          </div>
        </div>

        {/* Mini SVG Sparkline visual indicator */}
        {sparkline && sparkline.length > 0 && (
          <div className="h-10 w-24 pt-2">
            <svg className="h-full w-full overflow-visible" viewBox="0 0 100 40">
              <defs>
                <linearGradient id={`sparkGrad-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00F0FF" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {(() => {
                const min = Math.min(...sparkline) * 0.9;
                const max = Math.max(...sparkline) * 1.1;
                const points = sparkline
                  .map((val, idx) => {
                    const x = (idx / (sparkline.length - 1)) * 100;
                    const y = 40 - ((val - min) / (max - min || 1)) * 35;
                    return `${x},${y}`;
                  })
                  .join(' ');

                const firstX = 0;
                const lastX = 100;
                const fillPath = `M ${firstX},40 L ${points} L ${lastX},40 Z`;

                return (
                  <>
                    <path d={fillPath} fill={`url(#sparkGrad-${title})`} />
                    <polyline
                      fill="none"
                      stroke="#00F0FF"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={points}
                    />
                    {sparkline.length > 0 && (
                      <circle
                        cx="100"
                        cy={40 - ((sparkline[sparkline.length - 1] - min) / (max - min || 1)) * 35}
                        r="3"
                        fill="#00F0FF"
                        className="animate-pulse"
                      />
                    )}
                  </>
                );
              })()}
            </svg>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
