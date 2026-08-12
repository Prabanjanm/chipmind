import { Loader2 } from "lucide-react";

export function LoadingState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-panel)]/40 px-6 py-14 text-center">
      <Loader2 size={22} className="animate-spin text-[var(--color-cyan)]" />
      <div className="mono text-sm text-[var(--color-text-secondary)]">{message}</div>
    </div>
  );
}
