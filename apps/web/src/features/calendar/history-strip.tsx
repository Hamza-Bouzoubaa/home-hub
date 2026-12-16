import { todayIso } from "../../lib/dates";
import { shortDate } from "./calendar-format";
import type { EventHistory } from "./use-history";

const STRIP_LENGTH = 13;

const dot = {
  done: "bg-(--accent-500)",
  skipped: "border-2 border-dashed border-(--accent-500) opacity-70",
  missed: "border-2 border-stone-200 dark:border-stone-700",
};

/** The last 13 times, oldest first: filled = done, dashed = skipped, empty ring = no check-in. */
export function HistoryStrip({ recent }: { recent: EventHistory["recent"] }) {
  const today = todayIso();
  // Today without a check-in isn't missed yet, so it stays off the strip.
  const entries = recent
    .filter((entry) => entry.date < today || entry.checkIn?.status)
    .slice(0, STRIP_LENGTH)
    .reverse();
  const first = entries[0];
  const last = entries.at(-1);
  if (!first || !last) return null;

  return (
    // The list below says the same in words.
    <div aria-hidden>
      <ol className="flex justify-between gap-1.5 px-0.5">
        {entries.map(({ date, checkIn }) => {
          const status = checkIn?.status ?? "missed";
          return (
            <li
              key={date}
              title={`${shortDate(date)}: ${status}`}
              className={`size-4.5 rounded-full ${dot[status]}`}
            />
          );
        })}
      </ol>
      <p className="mt-1 flex justify-between px-0.5 text-[11px] text-stone-400">
        <span>{shortDate(first.date)}</span>
        <span>{shortDate(last.date)}</span>
      </p>
    </div>
  );
}
