import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import GlassCard from '../common/GlassCard';
import { Layers, Activity, Zap, Clock, Cpu } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-950/95 p-3 shadow-2xl backdrop-blur-md font-mono text-xs space-y-1.5 min-w-[160px]">
        <p className="font-bold text-cyan-400 border-b border-slate-800 pb-1">{label}</p>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center justify-between gap-4">
            <span style={{ color: entry.color }} className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}:
            </span>
            <span className="font-bold text-slate-100">
              {entry.value} {entry.unit || ''}
            </span>
          </div>
        ))}
      </div>
    );
  };
  return null;
};

export default function PPAChart({ data }) {
  const [activeTab, setActiveTab] = useState('ALL');

  if (!data || data.length === 0) return null;

  return (
    <GlassCard className="space-y-4">
      {/* Header and Metric Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="font-mono text-base font-bold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-cyan-400" />
            PPA Metric Progression over Iterations
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Synthesis & AI optimization trajectory across sequential tuning passes
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/80 p-1 text-xs font-mono">
          {[
            { id: 'ALL', label: 'All PPA' },
            { id: 'area', label: 'Area', icon: Cpu, color: 'text-cyan-400' },
            { id: 'timing', label: 'Timing', icon: Clock, color: 'text-emerald-400' },
            { id: 'power', label: 'Power', icon: Zap, color: 'text-amber-400' },
            { id: 'congestion', label: 'Congestion', icon: Activity, color: 'text-purple-400' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-all ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-white font-semibold shadow border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.icon && <tab.icon className={`h-3.5 w-3.5 ${tab.color}`} />}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Visualization */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'ALL' ? (
            <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="iteration" stroke="#64748B" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <YAxis yAxisId="left" stroke="#64748B" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748B" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono', paddingTop: '10px' }} />

              <Line yAxisId="left" type="monotone" dataKey="timing" name="Timing (ns)" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, fill: '#10B981' }} activeDot={{ r: 6 }} />
              <Line yAxisId="left" type="monotone" dataKey="power" name="Power (W)" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 4, fill: '#F59E0B' }} activeDot={{ r: 6 }} />
              <Line yAxisId="right" type="monotone" dataKey="congestion" name="Congestion (%)" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4, fill: '#8B5CF6' }} activeDot={{ r: 6 }} />
            </LineChart>
          ) : (
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={
                      activeTab === 'area' ? '#00F0FF' :
                      activeTab === 'timing' ? '#10B981' :
                      activeTab === 'power' ? '#F59E0B' : '#8B5CF6'
                    }
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="95%"
                    stopColor={
                      activeTab === 'area' ? '#00F0FF' :
                      activeTab === 'timing' ? '#10B981' :
                      activeTab === 'power' ? '#F59E0B' : '#8B5CF6'
                    }
                    stopOpacity={0.0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="iteration" stroke="#64748B" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <YAxis stroke="#64748B" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={activeTab}
                name={
                  activeTab === 'area' ? 'Area (µm²)' :
                  activeTab === 'timing' ? 'Timing Delay (ns)' :
                  activeTab === 'power' ? 'Power (W)' : 'Wire Congestion (%)'
                }
                stroke={
                  activeTab === 'area' ? '#00F0FF' :
                  activeTab === 'timing' ? '#10B981' :
                  activeTab === 'power' ? '#F59E0B' : '#8B5CF6'
                }
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#areaGrad)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
