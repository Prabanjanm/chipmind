import clsx from "clsx";

interface PPACardProps {
  label: string;
  value: number;
  unit: string;
  target?: number;
  utilization?: number;
  isBottleneck?: boolean;
  accent: "cyan" | "purple" | "amber";
  precision?: number;
}

const ACCENT_TEXT: Record<PPACardProps["accent"], string> = {
  cyan: "text-[var(--color-cyan)]",
  purple: "text-[var(--color-purple)]",
  amber: "text-[var(--color-amber)]",
};

const ACCENT_BAR: Record<PPACardProps["accent"], string> = {
  cyan: "bg-[var(--color-cyan)]",
  purple: "bg-[var(--color-purple)]",
  amber: "bg-[var(--color-amber)]",
};

export function PPACard({
  label,
  value,
  unit,
  target,
  utilization,
  isBottleneck,
  accent,
  precision = 3,
}: PPACardProps) {
  const pct = utilization !== undefined ? Math.min(utilization * 100, 999) : null;

  return (
    <div
      className={clsx(
        "panel flex flex-col gap-2 p-4",
        isBottleneck && "border-[var(--color-red)]/40",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-[var(--color-text-tertiary)] uppercase">
          {label}
        </span>
        {isBottleneck && (
          <span className="rounded-full border border-[var(--color-red)]/40 bg-[var(--color-red-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-red)]">
            Bottleneck
          </span>
        )}
      </div>

      <div className={clsx("mono text-2xl font-semibold", ACCENT_TEXT[accent])}>
        {value.toFixed(precision)}
        <span className="ml-1 text-sm font-normal text-[var(--color-text-tertiary)]">
          {unit}
        </span>
      </div>

      {target !== undefined && (
        <div className="mono text-xs text-[var(--color-text-tertiary)]">
          {value.toFixed(precision)} / {target.toFixed(precision)} {unit}
        </div>
      )}

      {pct !== null && (
        <div className="mt-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/5">
            <div
              className={clsx(
                "h-full rounded-full transition-all",
                pct > 100 ? "bg-[var(--color-red)]" : ACCENT_BAR[accent],
              )}
              style={{ width: `${Math.min(pct, 100)}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-[var(--color-text-tertiary)]">
            {pct.toFixed(1)}% of target
          </div>
        </div>
      )}
    </div>
  );
}
