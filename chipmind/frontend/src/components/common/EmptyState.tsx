import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[var(--color-border-default)] bg-[var(--color-bg-panel)]/40 px-6 py-14 text-center">
      {icon && <div className="text-[var(--color-text-tertiary)]">{icon}</div>}
      <div className="text-sm font-medium text-[var(--color-text-primary)]">
        {title}
      </div>
      {description && (
        <div className="max-w-sm text-xs text-[var(--color-text-tertiary)]">
          {description}
        </div>
      )}
      {action}
    </div>
  );
}
