import { Button } from "../../components/button";
import { todayIso } from "../../lib/dates";
import { errorMessage } from "../../lib/error-message";
import { describeRepeat } from "./calendar-format";
import { draftFrom, toInput } from "./event-draft";
import { useDeleteEvent, useSaveEvent } from "./use-calendar-mutations";
import type { CalendarEvent } from "./use-occurrences";

type DeleteConfirmProps = { event: CalendarEvent; onKeep: () => void; onDone: () => void };

/** "Delete Gym?" inside the form, offering to end a series instead so its history stays. */
export function DeleteConfirm({ event, onKeep, onDone }: DeleteConfirmProps) {
  const remove = useDeleteEvent();
  const save = useSaveEvent();
  const today = todayIso();
  const repeat = describeRepeat(event);
  // Ending the saved series, not the form's unsaved edits.
  const endedToday =
    repeat && event.startsOn <= today
      ? toInput({ ...draftFrom(event, event.startsOn), until: today }, event.ownerId)
      : null;
  const error = remove.error ?? save.error;

  return (
    <div className="rounded-2xl bg-rose-50 p-4 dark:bg-rose-500/10">
      <p className="font-semibold">Delete {event.title}?</p>
      <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-300">
        Removes {repeat ? repeat.charAt(0).toLowerCase() + repeat.slice(1) : "it"} and its
        check-ins. This can't be undone.
      </p>
      {error && (
        <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{errorMessage(error)}</p>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={onKeep}>
          Keep it
        </Button>
        <Button
          variant="danger"
          disabled={remove.isPending}
          onClick={() => remove.mutate(event.id, { onSuccess: onDone })}
        >
          Delete
        </Button>
      </div>
      {endedToday && (
        <p className="mt-3 text-center text-sm text-stone-500">
          Stopping for good?{" "}
          <button
            type="button"
            disabled={save.isPending}
            onClick={() => save.mutate({ id: event.id, json: endedToday }, { onSuccess: onDone })}
            className="font-semibold text-(--accent-700) underline-offset-2 hover:underline dark:text-(--accent-200)"
          >
            End it after today instead
          </button>
        </p>
      )}
    </div>
  );
}
