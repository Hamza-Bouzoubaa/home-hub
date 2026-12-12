import { currentMonth, monthName, shiftMonth } from "../lib/dates";

type MonthSwitcherProps = {
  /** "YYYY-MM" */
  month: string;
  onChange: (month: string) => void;
};

const arrow =
  "flex size-11 items-center justify-center rounded-full text-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800";

/** Previous / next month arrows around the month's name, and a way back to this month. */
export function MonthSwitcher({ month, onChange }: MonthSwitcherProps) {
  const today = currentMonth();
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Previous month"
        onClick={() => onChange(shiftMonth(month, -1))}
        className={arrow}
      >
        ‹
      </button>
      <h2 className="min-w-40 flex-1 text-center text-lg font-semibold md:flex-none">
        {monthName(month)}
      </h2>
      <button
        type="button"
        aria-label="Next month"
        onClick={() => onChange(shiftMonth(month, 1))}
        className={arrow}
      >
        ›
      </button>
      {month !== today && (
        <button
          type="button"
          onClick={() => onChange(today)}
          className="ml-1 h-9 rounded-full px-3 text-sm font-medium ring-1 ring-stone-200 hover:bg-stone-100 dark:ring-stone-700 dark:hover:bg-stone-800"
        >
          Today
        </button>
      )}
    </div>
  );
}
