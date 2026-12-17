import { useRef } from "react";
import { addDays, monthGrid } from "../../features/calendar/calendar-dates";
import { WEEKDAYS } from "../../features/calendar/calendar-format";

type DayGridProps = {
  month: string;
  today: string;
  value: string;
  min: string;
  onPick: (day: string) => void;
  onBrowse: (month: string) => void;
};

const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" });
const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

export function DayGrid({ month, today, value, min, onPick, onBrowse }: DayGridProps) {
  const pendingFocus = useRef("");
  const first =
    [value, today, min].find((day) => day >= min && day.startsWith(month)) ?? `${month}-01`;

  return (
    <div className="grid grid-cols-7 gap-y-1 text-center text-sm tabular-nums">
      {WEEKDAYS.map(({ short }) => (
        <span key={short} className="py-2 text-xs font-medium text-stone-500 dark:text-stone-400">
          {short}
        </span>
      ))}
      {monthGrid(month).map(({ day, inMonth }) => (
        <button
          key={day}
          type="button"
          aria-label={fullDate.format(new Date(day))}
          aria-current={day === today ? "date" : undefined}
          aria-pressed={value === day}
          disabled={day < min}
          data-autofocus={first === day || undefined}
          tabIndex={first === day ? 0 : -1}
          ref={(node) => {
            // An arrow across a month boundary needs the new grid before it can move focus.
            if (node && pendingFocus.current === day) {
              pendingFocus.current = "";
              node.focus();
            }
          }}
          onKeyDown={(event) => {
            const step = offsets[event.key];
            if (!step) return;
            event.preventDefault();
            const next = addDays(day, step);
            if (next < min || next.length !== 10) return;
            if (next.startsWith(month)) {
              event.currentTarget.parentElement
                ?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)
                ?.focus();
            } else {
              pendingFocus.current = next;
              onBrowse(next.slice(0, 7));
            }
          }}
          data-day={day}
          onClick={() => onPick(day)}
          className={`mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full focus-visible:outline-offset-1 focus-visible:outline-(--accent-500) disabled:opacity-25 ${
            value === day
              ? "bg-(--accent-600) font-bold text-white"
              : day === today
                ? "bg-(--accent-50) font-semibold text-(--accent-700) ring-1 ring-inset ring-(--accent-500) dark:bg-(--accent-500)/15 dark:text-(--accent-200)"
                : `enabled:hover:bg-stone-100 dark:enabled:hover:bg-stone-800 ${inMonth ? "" : "text-stone-400 dark:text-stone-500"}`
          }`}
        >
          {Number(day.slice(8))}
        </button>
      ))}
    </div>
  );
}
