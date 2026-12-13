import { type FormEvent, useState } from "react";
import { Button } from "../../components/button";
import { FieldRow } from "../../components/field-row";
import { PersonPicker } from "../../components/person-picker";
import { TextInput } from "../../components/text-input";
import { todayIso } from "../../lib/dates";
import { errorMessage } from "../../lib/error-message";
import { useMe } from "../household/use-me";
import { DateFields } from "./date-fields";
import { DeleteConfirm } from "./delete-confirm";
import { type Draft, draftFrom, toInput } from "./event-draft";
import { FieldInput } from "./field-input";
import { RepeatFields } from "./repeat-fields";
import { TimeFields } from "./time-fields";
import { useSaveEvent } from "./use-calendar-mutations";
import type { CalendarEvent } from "./use-occurrences";

const sectionLabel = "mb-2 text-xs font-semibold tracking-wide text-stone-500 uppercase";

type EventFormProps = { event?: CalendarEvent; date?: string; onDone: () => void };

/** What, who, how often, when: a new event, or every occurrence of an existing one. */
export function EventForm({ event, date, onDone }: EventFormProps) {
  const { me } = useMe();
  const [draft, setDraft] = useState(() => draftFrom(event, date ?? todayIso()));
  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const [deleting, setDeleting] = useState(false);
  const save = useSaveEvent();
  // Read on every render: members may load after the form opens.
  const ownerId = draft.ownerId === undefined ? (me?.id ?? null) : draft.ownerId;
  const input = toInput(draft, ownerId);

  function submit(formEvent: FormEvent) {
    formEvent.preventDefault();
    if (input) save.mutate({ id: event?.id, json: input }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {event && event.recurrence !== "none" && (
        <p className="-mt-2 rounded-xl border border-(--accent-100) bg-(--accent-50) px-3 py-2 text-sm text-(--accent-700) dark:border-(--accent-500)/20 dark:bg-(--accent-500)/10 dark:text-(--accent-200)">
          ↻ Changes apply to every {event.title}, past and future. Check-ins stay.
        </p>
      )}
      <TextInput
        aria-label="Title"
        placeholder="What's happening?"
        required
        maxLength={60}
        data-autofocus={event ? undefined : true}
        value={draft.title}
        onChange={(changeEvent) => update({ title: changeEvent.target.value })}
        className="h-13! text-lg! font-semibold"
      />
      <div>
        <p className={sectionLabel}>Who</p>
        <PersonPicker
          value={ownerId}
          onChange={(id) => update({ ownerId: id })}
          everyoneLabel="Everyone"
        />
      </div>
      <div>
        <p className={sectionLabel}>Repeats</p>
        <RepeatFields draft={draft} onChange={update} />
      </div>

      <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 dark:divide-stone-800 dark:border-stone-800">
        <TimeFields draft={draft} onChange={update} />
        <DateFields draft={draft} onChange={update} />
        <FieldRow label="Memo">
          <FieldInput
            aria-label="Memo"
            value={draft.memo}
            maxLength={200}
            onChange={(changeEvent) => update({ memo: changeEvent.target.value })}
            placeholder="Optional"
          />
        </FieldRow>
      </div>

      {save.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(save.error)}</p>
      )}
      {event && deleting ? (
        <DeleteConfirm event={event} onKeep={() => setDeleting(false)} onDone={onDone} />
      ) : (
        <div className="flex gap-2 md:justify-end">
          {event && (
            <Button
              variant="ghost"
              onClick={() => setDeleting(true)}
              className="text-rose-600! md:mr-auto dark:text-rose-400!"
            >
              Delete
            </Button>
          )}
          <Button variant="secondary" onClick={onDone} className="hidden md:inline-flex">
            Cancel
          </Button>
          <Button type="submit" disabled={!input || save.isPending} className="flex-1 md:flex-none">
            Save
          </Button>
        </div>
      )}
    </form>
  );
}
