import React from 'react';
import StatCard from '../common/StatCard';
import { Maximize2, Clock, Zap, Activity } from 'lucide-react';

export default function PPAMetrics({ metrics }) {
  if (!metrics || !metrics.summary) return null;

  const { area, timing, power, congestion } = metrics.summary;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="DIE AREA"
        value={area.after}
        beforeValue={area.before}
        change={area.delta}
        direction="down"
        icon={Maximize2}
      />
      <StatCard
        title="TIMING (DELAY)"
        value={timing.after}
        beforeValue={timing.before}
        change={timing.delta}
        direction="down"
        icon={Clock}
      />
      <StatCard
        title="TOTAL POWER"
        value={power.after}
        beforeValue={power.before}
        change={power.delta}
        direction="down"
        icon={Zap}
      />
      <StatCard
        title="CONGESTION"
        value={congestion.after}
        beforeValue={congestion.before}
        change={congestion.delta}
        direction="down"
        icon={Activity}
      />
    </div>
  );
}
