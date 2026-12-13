import { accentVars } from "../../lib/accent";
import { formatTimeRange } from "./calendar-format";
import { CheckInBadge } from "./check-in-badge";
import { feelingEmoji } from "./feelings";
import { NoteIcon } from "./note-icon";
import { useEventOwner } from "./use-event-owner";
import type { Occurrence } from "./use-occurrences";
import { type Box, HOUR_HEIGHT } from "./week-layout";

type TimeGridEventProps = {
  box: Box;
  /** The grid's first hour. */
  from: number;
  onOpen: (occurrence: Occurrence) => void;
};

/** An occurrence as a block on the week's time grid, sized by its start and end. */
export function TimeGridEvent({ box, from, onOpen }: TimeGridEventProps) {
  const { occurrence, start, end, depth } = box;
  const { event, checkIn } = occurrence;
  const { owner, color } = useEventOwner(event.ownerId);
  const skipped = checkIn?.status === "skipped";
  const marks = checkIn && (checkIn.status === "done" || checkIn.feeling || checkIn.note);

  return (
    <button
      type="button"
      onClick={() => onOpen(occurrence)}
      style={{
        ...accentVars(color),
        top: ((start - from * 60) / 60) * HOUR_HEIGHT,
        height: Math.max(((end - start) / 60) * HOUR_HEIGHT - 2, 18),
        left: `calc(${depth * 30}% + 3px)`,
      }}
      className={`absolute right-0.75 flex flex-col overflow-hidden rounded-lg px-1.5 py-1 text-left text-xs leading-tight text-(--accent-700) dark:text-(--accent-200) ${
        skipped
          ? "border-[1.5px] border-dashed border-(--accent-500) opacity-60"
          : "border-l-3 border-(--accent-500) bg-(--accent-100) dark:bg-[color-mix(in_oklab,var(--accent-500)_24%,var(--color-stone-900))]"
      } ${depth > 0 ? "ring-2 ring-white dark:ring-stone-900" : ""}`}
    >
      <span
        className={`block font-semibold ${marks ? "pr-10" : ""} ${skipped ? "line-through" : ""}`}
      >
        {event.title}
      </span>
      <span className="sr-only">, {owner?.name ?? "Everyone"}</span>
      <span className="block text-[11px] opacity-85">
        {formatTimeRange(event.startTime, event.endTime, { compact: true })}
      </span>
      {marks && (
        <span className="absolute top-1 right-1 flex items-center gap-0.75">
          {checkIn.feeling && feelingEmoji(checkIn.feeling)}
          {checkIn.note && <NoteIcon />}
          {checkIn.status === "done" && <CheckInBadge size="sm" />}
        </span>
      )}
    </button>
  );
}
