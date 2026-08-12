import { AlertOctagon } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = "Something went wrong", message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[var(--color-red)]/30 bg-[var(--color-red-soft)] px-6 py-10 text-center">
      <AlertOctagon size={22} className="text-[var(--color-red)]" />
      <div className="text-sm font-medium text-[var(--color-text-primary)]">{title}</div>
      <div className="max-w-md text-xs text-[var(--color-text-secondary)]">{message}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 rounded-md border border-[var(--color-red)]/40 px-3 py-1.5 text-xs font-medium text-[var(--color-red)] hover:bg-[var(--color-red)]/10"
        >
          Retry
        </button>
      )}
    </div>
  );
}
