import { useRef, useState } from "react";
import { Button } from "../../components/button";
import { accentVars } from "../../lib/accent";
import { todayIso } from "../../lib/dates";
import { errorMessage } from "../../lib/error-message";
import { describeRepeat, formatTimeRange, shortDate, weekdayName } from "./calendar-format";
import { CheckInButtons } from "./check-in-buttons";
import { CheckInNote } from "./check-in-note";
import { FeelingPicker } from "./feeling-picker";
import { OwnerAvatar } from "./owner-avatar";
import { StreakLink } from "./streak-link";
import { type CheckInInput, useSaveCheckIn } from "./use-calendar-mutations";
import { useEventOwner } from "./use-event-owner";
import type { Occurrence } from "./use-occurrences";

const sectionLabel = "mt-5 mb-2 text-xs font-semibold tracking-wide text-stone-500 uppercase";
const noCheckIn: CheckInInput = { status: null, feeling: null, note: null };

type CheckInPanelProps = { occurrence: Occurrence; onHistory: () => void; onEdit: () => void };

/** One occurrence: when and whose, then Done / Skip, how it felt and a note, saved as you tap. */
export function CheckInPanel({ occurrence, onHistory, onEdit }: CheckInPanelProps) {
  const { event, date } = occurrence;
  const { owner, color } = useEventOwner(event.ownerId);
  // Held here so taps show at once; `saved` is what to fall back to if a save fails.
  const [checkIn, setCheckIn] = useState(occurrence.checkIn ?? noCheckIn);
  const saved = useRef(checkIn);
  const save = useSaveCheckIn();
  const isFuture = date > todayIso();
  const repeat = describeRepeat(event);
  const time =
    event.startTime && event.endTime ? formatTimeRange(event.startTime, event.endTime) : "All day";

  // The API replaces the whole check-in, so every change sends all three fields.
  function change(patch: Partial<CheckInInput>) {
    const next = { ...checkIn, ...patch };
    setCheckIn(next);
    save.mutateAsync({ eventId: event.id, date, json: next }).then(
      () => {
        saved.current = next;
      },
      () => setCheckIn(saved.current),
    );
  }

  return (
    <div style={accentVars(color)}>
      <div className="-mt-2 flex gap-3">
        <span aria-hidden className="w-1.5 shrink-0 rounded-full bg-(--accent-500)" />
        <div className="min-w-0 space-y-1.5">
          <p className="text-sm text-stone-500">
            {weekdayName(date, "name")}, {shortDate(date)} · {time}
          </p>
          <p className="flex items-center gap-2 text-sm text-stone-500">
            <OwnerAvatar ownerId={event.ownerId} />
            {owner?.name ?? "Everyone"}
            {repeat && ` · ↻ ${repeat}`}
          </p>
          {event.memo && <p className="text-sm text-stone-600 dark:text-stone-300">{event.memo}</p>}
        </div>
      </div>

      <div className="mt-5">
        <CheckInButtons
          status={checkIn.status}
          isFuture={isFuture}
          // A feeling only belongs to something that was done.
          onChange={(status) =>
            change({ status, feeling: status === "done" ? checkIn.feeling : null })
          }
        />
      </div>
      {checkIn.status === "done" && (
        <>
          <p className={sectionLabel}>How was it?</p>
          <FeelingPicker value={checkIn.feeling} onChange={(feeling) => change({ feeling })} />
        </>
      )}
      <p className={sectionLabel}>Note</p>
      {/* Keyed so a rolled-back note shows the saved text again. */}
      <CheckInNote
        key={checkIn.note ?? ""}
        value={checkIn.note}
        onSave={(note) => change({ note })}
      />
      {isFuture && (
        <p className="mt-2 text-xs text-stone-500">
          Done and the feeling open up on the day itself.
          {checkIn.status === "skipped" && " Tap Skipped again to undo."}
        </p>
      )}

      {repeat && (
        <div className="mt-4 empty:hidden">
          <StreakLink eventId={event.id} onOpen={onHistory} />
        </div>
      )}
      {save.error && (
        <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{errorMessage(save.error)}</p>
      )}
      <div className="mt-4 flex items-center gap-3">
        <Button variant="secondary" onClick={onEdit}>
          {repeat ? "Edit series" : "Edit event"}
        </Button>
        <span className="ml-auto text-sm text-stone-500">
          {save.isPending ? "Saving…" : save.isSuccess && "✓ Saved"}
        </span>
      </div>
    </div>
  );
}
