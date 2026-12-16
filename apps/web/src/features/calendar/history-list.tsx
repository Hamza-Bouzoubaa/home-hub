import { weekdayDate } from "./calendar-format";
import { CheckInBadge } from "./check-in-badge";
import { feelingEmoji } from "./feelings";
import type { EventHistory } from "./use-history";

export type HistoryEntry = EventHistory["recent"][number];

type HistoryListProps = { recent: HistoryEntry[]; onPick: (entry: HistoryEntry) => void };

/** Each recent occurrence, newest first: done or skipped, how it felt, the note. Tap to open it. */
export function HistoryList({ recent, onPick }: HistoryListProps) {
  return (
    <ul className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-stone-800 dark:border-stone-800">
      {recent.map((entry) => {
        const { date, checkIn } = entry;
        return (
          <li key={date}>
            <button
              type="button"
              onClick={() => onPick(entry)}
              className="flex min-h-12 w-full items-center gap-2 text-left text-sm transition hover:bg-stone-50 dark:hover:bg-stone-800/50"
            >
              <span className="w-24 shrink-0 font-medium text-stone-700 dark:text-stone-300">
                {weekdayDate(date)}
              </span>
              {checkIn?.status === "done" && <CheckInBadge />}
              {checkIn?.status === "skipped" && (
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-500 dark:bg-stone-800">
                  Skipped
                </span>
              )}
              {!checkIn?.status && <span className="text-[13px] text-stone-400">No check-in</span>}
              {checkIn?.feeling && <span className="text-lg">{feelingEmoji(checkIn.feeling)}</span>}
              {checkIn?.note && (
                <span className="min-w-0 truncate text-stone-500">{checkIn.note}</span>
              )}
              <span aria-hidden className="ml-auto pr-1 text-stone-300 dark:text-stone-600">
                ›
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
