import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import Card from '../common/Card';
import { TrendingUp, PieChart as PieIcon } from 'lucide-react';

export default function MetricCharts({ iterations, modules }) {
  const lineData = (iterations || []).map((item) => ({
    name: `Iter ${item.iteration}`,
    timing: parseFloat(item.timing),
    area: parseFloat(item.area.replace(/,/g, '')),
    power: parseFloat(item.power)
  }));

  const barData = (modules || []).map((m) => ({
    name: m.name,
    area: m.area,
    color: m.color || '#2563EB'
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Timing Delay Line Chart */}
      <Card
        title="TIMING DELAY REDUCTION CURVE"
        subtitle="Nanoseconds (ns) over 6 Iterations"
        icon={TrendingUp}
      >
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" stroke="#64748B" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis stroke="#64748B" tick={{ fontSize: 11, fill: '#64748B' }} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#2563EB',
                  borderRadius: '8px',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  color: '#0F172A',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                }}
              />
              <Line
                type="monotone"
                dataKey="timing"
                stroke="#2563EB"
                strokeWidth={3}
                dot={{ fill: '#2563EB', r: 4 }}
                activeDot={{ r: 7, stroke: '#1D4ED8', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Module Area Bar Chart */}
      <Card
        title="MODULE AREA BREAKDOWN (µm²)"
        subtitle="Cell footprint occupancy per module block"
        icon={PieIcon}
      >
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} />
              <YAxis stroke="#64748B" tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#2563EB',
                  borderRadius: '8px',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  color: '#0F172A',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                }}
              />
              <Bar dataKey="area" radius={[4, 4, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || '#2563EB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
