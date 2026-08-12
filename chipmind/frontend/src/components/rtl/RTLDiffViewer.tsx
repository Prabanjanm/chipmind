import { useMemo } from "react";
import { diffLines } from "diff";
import clsx from "clsx";

interface RTLDiffViewerProps {
  baseline: string;
  candidate: string;
}

export function RTLDiffViewer({ baseline, candidate }: RTLDiffViewerProps) {
  const parts = useMemo(() => diffLines(baseline, candidate), [baseline, candidate]);

  let lineNo = 0;

  return (
    <div className="mono max-h-[520px] overflow-auto rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-inset)] text-[12.5px] leading-6">
      {parts.map((part, i) => {
        const lines = part.value.replace(/\n$/, "").split("\n");
        return lines.map((line, j) => {
          lineNo += 1;
          return (
            <div
              key={`${i}-${j}`}
              className={clsx(
                "flex px-3",
                part.added && "bg-[var(--color-green-soft)]",
                part.removed && "bg-[var(--color-red-soft)]",
              )}
            >
              <span className="mr-3 w-8 shrink-0 select-none text-right text-[var(--color-text-tertiary)]">
                {lineNo}
              </span>
              <span
                className={clsx(
                  "mr-2 w-3 shrink-0 select-none",
                  part.added && "text-[var(--color-green)]",
                  part.removed && "text-[var(--color-red)]",
                )}
              >
                {part.added ? "+" : part.removed ? "-" : ""}
              </span>
              <span
                className={clsx(
                  "whitespace-pre-wrap",
                  part.added && "text-[var(--color-green)]",
                  part.removed && "text-[var(--color-red)]",
                  !part.added && !part.removed && "text-[var(--color-text-secondary)]",
                )}
              >
                {line}
              </span>
            </div>
          );
        });
      })}
    </div>
  );
}
