import React from 'react';
import Card from '../common/Card';
import { ArrowLeftRight, CheckCircle2 } from 'lucide-react';

export default function ComparisonCard({ summary }) {
  if (!summary) return null;

  const rows = [
    { label: 'Die Area', before: summary.area.before, after: summary.area.after, delta: summary.area.delta },
    { label: 'Critical Path Timing', before: summary.timing.before, after: summary.timing.after, delta: summary.timing.delta },
    { label: 'Power Consumption', before: summary.power.before, after: summary.power.after, delta: summary.power.delta },
    { label: 'Max Routing Congestion', before: summary.congestion.before, after: summary.congestion.after, delta: summary.congestion.delta }
  ];

  return (
    <Card
      title="PPA IMPROVEMENT MATRIX"
      subtitle="Before vs After AI Optimization Delta"
      icon={ArrowLeftRight}
      className="w-full"
    >
      <div className="overflow-x-auto font-mono text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase bg-slate-50">
              <th className="py-2.5 px-3 font-bold">METRIC PARAMETER</th>
              <th className="py-2.5 px-3 font-bold">BEFORE (BASELINE)</th>
              <th className="py-2.5 px-3 font-bold">AFTER (AI OPTIMIZED)</th>
              <th className="py-2.5 px-3 font-bold text-right">IMPROVEMENT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50 transition">
                <td className="py-3 px-3 font-sans font-bold text-slate-900">{row.label}</td>
                <td className="py-3 px-3 text-slate-500 line-through">{row.before}</td>
                <td className="py-3 px-3 text-blue-700 font-bold">{row.after}</td>
                <td className="py-3 px-3 text-right">
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    {row.delta}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
