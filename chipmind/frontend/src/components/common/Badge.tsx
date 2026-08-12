import type { ReactNode } from "react";
import clsx from "clsx";

export type BadgeTone = "neutral" | "cyan" | "green" | "amber" | "red" | "purple" | "blue";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "text-[var(--color-text-secondary)] border-[var(--color-border-default)] bg-black/5",
  cyan: "text-[var(--color-cyan)] border-[var(--color-cyan)]/30 bg-[var(--color-cyan-soft)]",
  green: "text-[var(--color-green)] border-[var(--color-green)]/30 bg-[var(--color-green-soft)]",
  amber: "text-[var(--color-amber)] border-[var(--color-amber)]/30 bg-[var(--color-amber-soft)]",
  red: "text-[var(--color-red)] border-[var(--color-red)]/30 bg-[var(--color-red-soft)]",
  purple: "text-[var(--color-purple)] border-[var(--color-purple)]/30 bg-[var(--color-purple-soft)]",
  blue: "text-[var(--color-blue)] border-[var(--color-blue)]/30 bg-[var(--color-blue-soft)]",
};

export function Badge({
  children,
  tone = "neutral",
  icon,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        TONE_CLASSES[tone],
      )}
    >
      {icon}
      {children}
    </span>
  );
}
