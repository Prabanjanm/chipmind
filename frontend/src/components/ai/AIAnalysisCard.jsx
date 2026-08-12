import React from 'react';
import { Sparkles, AlertTriangle, Target, Lightbulb, HelpCircle } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';

export default function AIAnalysisCard({ analysis }) {
  if (!analysis) return null;

  return (
    <Card
      title="AI ANALYSIS REPORT"
      subtitle={`Design: ${analysis.designName}`}
      icon={Sparkles}
      badge={<StatusBadge status="ANALYSIS READY" size="sm" />}
      className="h-full"
    >
      <div className="space-y-4 font-mono text-xs">
        {/* Identified Issue Section */}
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 space-y-1.5">
          <div className="flex items-center justify-between text-rose-700 text-xs font-bold">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              DETECTED BOTTLENECK
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-100 border border-rose-300 text-rose-800 text-[10px]">
              SEVERITY: {analysis.severity}
            </span>
          </div>
          <p className="text-slate-900 text-sm font-sans font-bold pt-1">
            {analysis.detectedIssue}
          </p>
          <div className="text-slate-600 text-[11px]">
            Critical Gate Path Depth: <strong className="text-rose-700 font-bold">{analysis.criticalPathDepth} gate levels</strong>
          </div>
        </div>

        {/* Optimization Target */}
        <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 space-y-1">
          <div className="flex items-center gap-1.5 text-blue-700 text-xs font-bold uppercase tracking-wider">
            <Target className="w-4 h-4 text-blue-600" />
            OPTIMIZATION TARGET
          </div>
          <p className="text-slate-900 text-xs font-semibold font-sans">
            {analysis.target}
          </p>
        </div>

        {/* AI Recommendation */}
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold uppercase tracking-wider">
            <Lightbulb className="w-4 h-4 text-emerald-600" />
            AI RECOMMENDATION
          </div>
          <h4 className="text-slate-900 font-bold font-sans text-xs">
            {analysis.recommendationTitle}
          </h4>
          <p className="text-slate-700 text-xs leading-relaxed font-sans">
            {analysis.recommendationBody}
          </p>
        </div>

        {/* WHY Analysis Section */}
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center gap-1.5 text-purple-700 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-4 h-4 text-purple-600" />
            WHY? (ROOT CAUSE ANALYSIS)
          </div>
          <p className="text-slate-700 text-xs leading-relaxed font-sans">
            {analysis.whyAnalysis}
          </p>
        </div>
      </div>
    </Card>
  );
}
