import { accentVars } from "../../lib/accent";
import { formatTime } from "./calendar-format";
import { CheckInBadge } from "./check-in-badge";
import { OwnerAvatar } from "./owner-avatar";
import { useEventOwner } from "./use-event-owner";
import type { Occurrence } from "./use-occurrences";

type HomeWidgetRowProps = {
  occurrence: Occurrence;
  /** Already over today: muted. */
  past?: boolean;
  /** "now" or "in 3 h" on the next thing today. */
  soon?: string;
};

/** "▍10:00 am  Groceries ✓ (S)" in the owner's colour. */
export function HomeWidgetRow({ occurrence, past = false, soon }: HomeWidgetRowProps) {
  const { event, checkIn } = occurrence;
  const { color } = useEventOwner(event.ownerId);

  return (
    <li style={accentVars(color)} className="flex min-h-8 items-center gap-2 text-sm">
      <span aria-hidden className="h-5.5 w-1 shrink-0 rounded-full bg-(--accent-500)" />
      <span
        className={`w-16 shrink-0 text-[13px] tabular-nums ${past ? "text-stone-400" : "text-stone-500"}`}
      >
        {event.startTime ? formatTime(event.startTime) : "All day"}
      </span>
      <span className={`min-w-0 flex-1 truncate font-semibold ${past ? "text-stone-400" : ""}`}>
        {event.title}
      </span>
      {checkIn?.status === "done" && <CheckInBadge />}
      {soon && (
        <span className="shrink-0 rounded-full bg-(--accent-100) px-2 py-0.5 text-[11px] font-semibold text-(--accent-700) dark:bg-(--accent-500)/20 dark:text-(--accent-200)">
          {soon}
        </span>
      )}
      <OwnerAvatar ownerId={event.ownerId} />
    </li>
  );
}
