import { accentVars } from "../../lib/accent";
import { formatTime } from "./calendar-format";
import { CheckInBadge } from "./check-in-badge";
import { OccurrenceDetails } from "./occurrence-details";
import { OwnerAvatar } from "./owner-avatar";
import { useEventOwner } from "./use-event-owner";
import type { Occurrence } from "./use-occurrences";

type OccurrenceRowProps = { occurrence: Occurrence; onOpen: (occurrence: Occurrence) => void };

/** One line of an agenda: when, whose colour, what, and who. Skipped ones fade and strike. */
export function OccurrenceRow({ occurrence, onOpen }: OccurrenceRowProps) {
  const { event, checkIn } = occurrence;
  const { color } = useEventOwner(event.ownerId);
  const skipped = checkIn?.status === "skipped";
  const fade = skipped ? "opacity-50" : "";

  return (
    <button
      type="button"
      onClick={() => onOpen(occurrence)}
      style={accentVars(color)}
      className="flex min-h-14.5 w-full items-center gap-2.5 py-2.5 text-left"
    >
      <span className={`w-16 shrink-0 text-[13px] leading-snug font-semibold tabular-nums ${fade}`}>
        {event.allDay || !event.startTime ? (
          "All day"
        ) : (
          <>
            {formatTime(event.startTime)}
            {event.endTime && (
              <span className="block text-xs font-normal text-stone-500">
                {formatTime(event.endTime)}
              </span>
            )}
          </>
        )}
      </span>
      <span
        className={`w-1 shrink-0 self-stretch rounded ${skipped ? "border-[1.5px] border-dashed border-(--accent-500)" : "bg-(--accent-500)"}`}
      />
      <span className={`min-w-0 flex-1 ${fade}`}>
        <span className="flex items-center gap-1.5 text-[15px] font-semibold">
          <span className={`truncate ${skipped ? "line-through" : ""}`}>{event.title}</span>
          {checkIn?.status === "done" && <CheckInBadge />}
        </span>
        <OccurrenceDetails occurrence={occurrence} />
      </span>
      <OwnerAvatar ownerId={event.ownerId} />
    </button>
  );
}
