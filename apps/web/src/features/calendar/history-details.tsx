import { Skeleton } from "../../components/skeleton";
import { accentVars } from "../../lib/accent";
import { errorMessage } from "../../lib/error-message";
import { describeRepeat } from "./calendar-format";
import { type HistoryEntry, HistoryList } from "./history-list";
import { HistoryStrip } from "./history-strip";
import { OwnerAvatar } from "./owner-avatar";
import { StreakStats } from "./streak-stats";
import { useEventOwner } from "./use-event-owner";
import { useHistory } from "./use-history";
import type { CalendarEvent } from "./use-occurrences";

type HistoryDetailsProps = { event: CalendarEvent; onPick: (entry: HistoryEntry) => void };

/** Whose it is, the streak and last 30 days, the last few times as dots, then each one. */
export function HistoryDetails({ event, onPick }: HistoryDetailsProps) {
  const { owner, color } = useEventOwner(event.ownerId);
  const { data: history, isPending, error } = useHistory(event.id);
  const repeat = describeRepeat(event);

  return (
    <div style={accentVars(color)} className="flex flex-col gap-4">
      <p className="-mt-2 flex items-center gap-2 text-sm text-stone-500">
        <OwnerAvatar ownerId={event.ownerId} size="md" />
        {owner?.name ?? "Everyone"}
        {repeat && ` · ${repeat}`}
      </p>
      {isPending && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <Skeleton className="h-18" />
            <Skeleton className="h-18" />
          </div>
          <Skeleton className="h-5" />
          <Skeleton className="h-40" />
        </>
      )}
      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(error)}</p>}
      {history && (
        <>
          <StreakStats streak={history.streak} last30={history.last30} />
          <HistoryStrip recent={history.recent} />
          <HistoryList recent={history.recent} onPick={onPick} />
        </>
      )}
    </div>
  );
}
