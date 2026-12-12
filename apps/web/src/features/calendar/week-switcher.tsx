import { todayIso } from "../../lib/dates";
import { addDays, shiftWeek, weekLabel, weekStart } from "./calendar-dates";

type WeekSwitcherProps = {
  /** The Monday of the displayed week. */
  start: string;
  onChange: (start: string) => void;
};

const arrow =
  "flex size-11 items-center justify-center rounded-full text-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800";

/** Previous / next week arrows around the week's span, and a way back to this week. */
export function WeekSwitcher({ start, onChange }: WeekSwitcherProps) {
  const thisWeek = weekStart(todayIso());
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Previous week"
        onClick={() => onChange(shiftWeek(start, -1))}
        className={arrow}
      >
        ‹
      </button>
      <h2 className="min-w-40 flex-1 text-center text-lg font-semibold md:flex-none">
        {weekLabel(start, addDays(start, 6))}
      </h2>
      <button
        type="button"
        aria-label="Next week"
        onClick={() => onChange(shiftWeek(start, 1))}
        className={arrow}
      >
        ›
      </button>
      {start !== thisWeek && (
        <button
          type="button"
          onClick={() => onChange(thisWeek)}
          className="ml-1 h-9 rounded-full px-3 text-sm font-medium ring-1 ring-stone-200 hover:bg-stone-100 dark:ring-stone-700 dark:hover:bg-stone-800"
        >
          Today
        </button>
      )}
    </div>
  );
}
