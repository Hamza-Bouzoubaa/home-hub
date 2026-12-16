import { describeRepeat } from "./calendar-format";
import { feelingEmoji } from "./feelings";
import { NoteIcon } from "./note-icon";
import type { Occurrence } from "./use-occurrences";

/** The small line under a title: "↻ Every Mon, Wed, Fri · 🙂 · 💬 New PR", or "Skipped · 💬 Sick". */
export function OccurrenceDetails({ occurrence }: { occurrence: Occurrence }) {
  const { event, checkIn } = occurrence;
  const repeat = describeRepeat(event, { short: true });
  const lead =
    checkIn?.status === "skipped" ? "Skipped" : repeat ? `↻ ${repeat}` : event.memo || null;
  if (!lead && !checkIn?.feeling && !checkIn?.note) return null;

  return (
    <span className="mt-px block truncate text-xs text-stone-500 *:not-first:before:content-['_·_']">
      {lead && <span>{lead}</span>}
      {checkIn?.feeling && <span>{feelingEmoji(checkIn.feeling)}</span>}
      {checkIn?.note && (
        <span>
          <NoteIcon /> {checkIn.note}
        </span>
      )}
    </span>
  );
}
