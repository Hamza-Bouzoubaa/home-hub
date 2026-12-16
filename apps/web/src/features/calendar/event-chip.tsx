import { accentVars } from "../../lib/accent";
import { formatTime } from "./calendar-format";
import { CheckInBadge } from "./check-in-badge";
import { useEventOwner } from "./use-event-owner";
import type { Occurrence } from "./use-occurrences";

type EventChipProps = { occurrence: Occurrence; onOpen: (occurrence: Occurrence) => void };

const looks = {
  timed:
    "bg-(--accent-50) pl-2 shadow-[inset_3px_0_0_var(--accent-500)] dark:bg-(--accent-500)/12 dark:text-(--accent-100)",
  allDay:
    "bg-(--accent-100) text-(--accent-700) dark:bg-(--accent-500)/25 dark:text-(--accent-200)",
  skipped:
    "pl-2 text-stone-500 shadow-[inset_3px_0_0_var(--color-stone-200)] dark:shadow-[inset_3px_0_0_var(--color-stone-700)]",
};

/** An occurrence in a month cell or the week's all-day row: title first, start time after. */
export function EventChip({ occurrence, onOpen }: EventChipProps) {
  const { event, checkIn } = occurrence;
  const { owner, color } = useEventOwner(event.ownerId);
  const skipped = checkIn?.status === "skipped";
  const done = checkIn?.status === "done";

  return (
    <button
      type="button"
      onClick={() => onOpen(occurrence)}
      style={accentVars(color)}
      className={`flex h-5.5 min-w-0 items-center gap-1 rounded-[7px] px-1.5 text-left text-xs ${looks[skipped ? "skipped" : event.allDay ? "allDay" : "timed"]}`}
    >
      <span className={`min-w-0 flex-1 truncate ${skipped ? "line-through" : "font-semibold"}`}>
        {event.title}
      </span>
      {/* Colour is never the only cue to whose it is. */}
      <span className="sr-only">, {owner?.name ?? "Everyone"}</span>
      {done &&
        (event.allDay ? (
          <CheckInBadge size="sm" />
        ) : (
          <span
            role="img"
            aria-label="Done"
            className="text-[11px] font-extrabold text-(--accent-500)"
          >
            ✓
          </span>
        ))}
      {!event.allDay && event.startTime && (
        <span className="shrink-0 text-[10.5px] text-stone-500 tabular-nums dark:text-stone-400">
          {formatTime(event.startTime, { compact: true })}
        </span>
      )}
    </button>
  );
}
