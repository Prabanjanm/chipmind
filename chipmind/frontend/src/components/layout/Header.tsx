import { CircuitBoard, UserCircle2 } from "lucide-react";
import { GlobalSearch } from "./GlobalSearch";

export function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-base)] px-4">
      <div className="flex items-center gap-2.5">
        <CircuitBoard size={20} className="text-[var(--color-cyan)]" />
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-wide text-[var(--color-text-primary)]">
            ChipMind
          </div>
          <div className="text-[10px] text-[var(--color-text-tertiary)]">
            AI Chip Design Agent
          </div>
        </div>
      </div>

      <div className="hidden flex-1 justify-center px-6 md:flex">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
        <UserCircle2 size={22} />
        <span className="hidden text-sm sm:inline">Engineer</span>
      </div>
    </header>
  );
}
