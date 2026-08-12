interface Metric {
  label: string;
  unit: string;
  baseline: number;
  optimized: number | null;
}

export function PPAComparisonChart({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="flex flex-col gap-5">
      {metrics.map((m) => {
        const max = Math.max(m.baseline, m.optimized ?? 0, 0.0001);
        const baselinePct = (m.baseline / max) * 100;
        const optimizedPct = m.optimized !== null ? (m.optimized / max) * 100 : 0;
        const improved = m.optimized !== null && m.optimized < m.baseline;

        return (
          <div key={m.label}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--color-text-primary)]">
                {m.label}
              </span>
              {m.optimized !== null && (
                <span
                  className={
                    improved ? "text-[var(--color-green)]" : "text-[var(--color-amber)]"
                  }
                >
                  {improved ? "▼" : "▲"}{" "}
                  {Math.abs(
                    ((m.baseline - m.optimized) / (m.baseline || 1)) * 100,
                  ).toFixed(1)}
                  %
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="w-16 shrink-0 text-[10px] text-[var(--color-text-tertiary)]">
                  Baseline
                </span>
                <div className="h-3 flex-1 overflow-hidden rounded-sm bg-black/5">
                  <div
                    className="h-full rounded-sm bg-[var(--color-purple)]"
                    style={{ width: `${baselinePct}%` }}
                  />
                </div>
                <span className="mono w-20 shrink-0 text-right text-[11px] text-[var(--color-text-secondary)]">
                  {m.baseline.toFixed(3)} {m.unit}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-16 shrink-0 text-[10px] text-[var(--color-text-tertiary)]">
                  Optimized
                </span>
                <div className="h-3 flex-1 overflow-hidden rounded-sm bg-black/5">
                  {m.optimized !== null && (
                    <div
                      className="h-full rounded-sm bg-[var(--color-cyan)]"
                      style={{ width: `${optimizedPct}%` }}
                    />
                  )}
                </div>
                <span className="mono w-20 shrink-0 text-right text-[11px] text-[var(--color-text-secondary)]">
                  {m.optimized !== null ? `${m.optimized.toFixed(3)} ${m.unit}` : "—"}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
