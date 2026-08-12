import { CATEGORY_COLOR, CATEGORY_LABEL } from "./categoryColors";

export function CategoryLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-[11px] text-[var(--color-text-secondary)]">
      {(Object.keys(CATEGORY_COLOR) as Array<keyof typeof CATEGORY_COLOR>).map((key) => (
        <div key={key} className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm"
            style={{ background: CATEGORY_COLOR[key] }}
          />
          {CATEGORY_LABEL[key]}
        </div>
      ))}
      <div className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-sm border-2 border-[var(--color-red)]" />
        Critical Path
      </div>
    </div>
  );
}
