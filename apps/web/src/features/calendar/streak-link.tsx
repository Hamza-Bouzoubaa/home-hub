import { useHistory } from "./use-history";

type StreakLinkProps = { eventId: number; onOpen: () => void };

/**
 * "🔥 5 in a row · 11 of 13 done in the last 30 days", opening the event's history.
 * Hidden until the event has a check-in: before that there's no history to show.
 */
export function StreakLink({ eventId, onOpen }: StreakLinkProps) {
  const { data: history } = useHistory(eventId);
  if (!history?.recent.some((entry) => entry.checkIn?.status)) return null;
  const { streak, last30 } = history;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 rounded-2xl border border-(--accent-100) bg-(--accent-50) px-3.5 py-3 text-left transition hover:border-(--accent-200) dark:border-(--accent-500)/20 dark:bg-(--accent-500)/10"
    >
      <span aria-hidden className="text-[22px]">
        {streak > 0 ? "🔥" : "🗓️"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{streak > 0 ? `${streak} in a row` : "History"}</span>
        <span className="block text-sm text-stone-500">
          {last30.done} of {last30.total} done in the last 30 days
        </span>
      </span>
      <span aria-hidden className="text-lg text-stone-400">
        ›
      </span>
    </button>
  );
}
