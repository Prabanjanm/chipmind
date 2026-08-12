import type { ReactNode } from "react";
import clsx from "clsx";

interface PanelProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function Panel({ title, subtitle, action, children, className, noPadding }: PanelProps) {
  return (
    <div className={clsx("panel flex flex-col", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-4 py-3">
          <div>
            {title && (
              <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                {title}
              </div>
            )}
            {subtitle && (
              <div className="text-xs text-[var(--color-text-tertiary)]">{subtitle}</div>
            )}
          </div>
          {action}
        </div>
      )}
      <div className={clsx(!noPadding && "p-4", "flex-1")}>{children}</div>
    </div>
  );
}
