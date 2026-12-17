import { monthName } from "../../lib/dates";

type MonthGridProps = {
  year: string;
  selected: string;
  min: string;
  onPick: (month: string) => void;
};

export function MonthGrid({ year, selected, min, onPick }: MonthGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2 py-2">
      {Array.from({ length: 12 }, (_, index) => {
        const month = `${year}-${String(index + 1).padStart(2, "0")}`;
        const label = monthName(month, { year: false });
        return (
          <button
            key={month}
            type="button"
            aria-label={`${label} ${year}`}
            aria-pressed={selected === month}
            data-autofocus={selected === month || undefined}
            disabled={month < min}
            onClick={() => onPick(month)}
            className="h-12 rounded-xl bg-stone-50 text-sm font-medium hover:bg-stone-100 disabled:opacity-30 aria-pressed:bg-(--accent-600) aria-pressed:text-white dark:bg-stone-800 dark:hover:bg-stone-700 dark:aria-pressed:bg-(--accent-600)"
          >
            {label.slice(0, 3)}
          </button>
        );
      })}
    </div>
  );
}
