import { type FormEvent, useState } from "react";
import { Button } from "../../components/button";
import { SegmentedControl } from "../../components/segmented-control";
import { TextInput } from "../../components/text-input";
import { todayIso } from "../../lib/dates";
import { errorMessage } from "../../lib/error-message";
import { FieldRow } from "../budget/shared/field-row";
import { useMembers } from "../household/use-members";
import { WEEKDAYS } from "./calendar-dates";
import { type CalendarEvent, type EventInput, useDeleteEvent, useSaveEvent } from "./use-events";

type Recurrence = "none" | "weekly" | "monthly";

type Draft = {
  title: string;
  memo: string;
  ownerId: number | null;
  recurrence: Recurrence;
  date: string;
  weekdays: number[];
  dayOfMonth: number;
  startTime: string;
  endTime: string;
};

const repeatOptions: { value: Recurrence; label: string }[] = [
  { value: "none", label: "Once" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

function draftFrom(rule: CalendarEvent | undefined, date?: string): Draft {
  if (rule) {
    return {
      title: rule.title,
      memo: rule.memo ?? "",
      ownerId: rule.ownerId,
      recurrence: rule.recurrence,
      date: rule.date ?? todayIso(),
      weekdays: rule.weekdays ?? [],
      dayOfMonth: rule.dayOfMonth ?? 1,
      // The time inputs want "HH:MM"; Postgres echoes "HH:MM:SS".
      startTime: rule.startTime.slice(0, 5),
      endTime: rule.endTime.slice(0, 5),
    };
  }
  return {
    title: "",
    memo: "",
    ownerId: null,
    recurrence: "none",
    date: date ?? todayIso(),
    // Mon–Fri and day 1 are preselected, so there's always something to edit.
    weekdays: [1, 2, 3, 4, 5],
    dayOfMonth: 1,
    startTime: "09:00",
    endTime: "10:00",
  };
}

/** The API's discriminated-union input, or null while the draft can't be one. */
function toInput(draft: Draft): EventInput | null {
  const title = draft.title.trim();
  if (!title) return null;
  const base = {
    title,
    memo: draft.memo.trim() || null,
    ownerId: draft.ownerId,
    startTime: draft.startTime,
    endTime: draft.endTime,
  };
  if (draft.recurrence === "none") {
    if (!draft.date) return null;
    return { ...base, recurrence: "none", date: draft.date };
  }
  if (draft.recurrence === "weekly") {
    if (draft.weekdays.length === 0) return null;
    return { ...base, recurrence: "weekly", weekdays: draft.weekdays };
  }
  return { ...base, recurrence: "monthly", dayOfMonth: draft.dayOfMonth };
}

type EventFormProps = {
  /** Edit this rule; otherwise a new event. */
  rule?: CalendarEvent;
  /** For a new one: the day it starts on. */
  date?: string;
  onDone: () => void;
};

export function EventForm({ rule, date, onDone }: EventFormProps) {
  const [draft, setDraft] = useState(() => draftFrom(rule, date));
  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const { data: members = [] } = useMembers();
  const save = useSaveEvent();
  const remove = useDeleteEvent();

  const input = toInput(draft);
  // "HH:MM" strings compare chronologically.
  const canSave = input !== null && draft.endTime > draft.startTime;

  function changeRecurrence(recurrence: Recurrence) {
    // Weekly without days and "once" without a date get their preselects back.
    update({
      recurrence,
      weekdays:
        recurrence === "weekly" && draft.weekdays.length === 0 ? [1, 2, 3, 4, 5] : draft.weekdays,
      date: recurrence === "none" && !draft.date ? todayIso() : draft.date,
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input) return;
    save.mutate({ id: rule?.id, json: input }, { onSuccess: onDone });
  }

  function deleteEvent() {
    if (!rule || !confirm("Delete this event and all its occurrences?")) return;
    remove.mutate(rule.id, { onSuccess: onDone });
  }

  const error = save.error ?? remove.error;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {rule && (
        <p className="text-sm text-stone-500">Editing changes every occurrence of this event.</p>
      )}
      <SegmentedControl
        options={repeatOptions}
        value={draft.recurrence}
        onChange={changeRecurrence}
      />

      <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 dark:divide-stone-800 dark:border-stone-800">
        <FieldRow label="Title">
          <TextInput
            required
            maxLength={60}
            placeholder="e.g. Work"
            value={draft.title}
            onChange={(event) => update({ title: event.target.value })}
            className="my-0.5 w-full"
          />
        </FieldRow>
        {draft.recurrence === "none" && (
          <FieldRow label="Date">
            <TextInput
              type="date"
              required
              value={draft.date}
              onChange={(event) => update({ date: event.target.value })}
              className="my-0.5 w-full"
            />
          </FieldRow>
        )}
        {draft.recurrence === "weekly" && (
          <FieldRow label="Days">
            <WeekdayChips selected={draft.weekdays} onChange={(weekdays) => update({ weekdays })} />
          </FieldRow>
        )}
        {draft.recurrence === "monthly" && (
          <FieldRow label="Day">
            <DayOfMonthGrid
              value={draft.dayOfMonth}
              onChange={(dayOfMonth) => update({ dayOfMonth })}
            />
          </FieldRow>
        )}
        <FieldRow label="Starts">
          <TextInput
            type="time"
            required
            value={draft.startTime}
            onChange={(event) => update({ startTime: event.target.value })}
            className="my-0.5"
          />
        </FieldRow>
        <FieldRow label="Ends">
          <TextInput
            type="time"
            required
            value={draft.endTime}
            onChange={(event) => update({ endTime: event.target.value })}
            className="my-0.5"
          />
        </FieldRow>
        <FieldRow label="Owner">
          <SegmentedControl
            className="w-full"
            options={[
              ...members.map((member) => ({ value: String(member.id), label: member.name })),
              { value: "everyone", label: "Everyone" },
            ]}
            value={draft.ownerId === null ? "everyone" : String(draft.ownerId)}
            onChange={(value) => update({ ownerId: value === "everyone" ? null : Number(value) })}
          />
        </FieldRow>
        <FieldRow label="Memo">
          <TextInput
            maxLength={200}
            placeholder="Optional note"
            value={draft.memo}
            onChange={(event) => update({ memo: event.target.value })}
            className="my-0.5 w-full"
          />
        </FieldRow>
      </div>

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(error)}</p>}
      <div className="flex gap-2">
        {rule && (
          <Button variant="ghost" onClick={deleteEvent} disabled={remove.isPending}>
            Delete
          </Button>
        )}
        <Button type="submit" disabled={!canSave || save.isPending} className="flex-1">
          Save
        </Button>
      </div>
    </form>
  );
}

/** Seven toggleable day chips; SegmentedControl is single-select, so this is its own control. */
function WeekdayChips({
  selected,
  onChange,
}: {
  selected: number[];
  onChange: (weekdays: number[]) => void;
}) {
  return (
    <fieldset className="flex w-full min-w-0 gap-1 py-1" aria-label="Days of the week">
      {WEEKDAYS.map(({ iso, letter, name }) => (
        <button
          key={iso}
          type="button"
          aria-pressed={selected.includes(iso)}
          aria-label={name}
          onClick={() =>
            onChange(
              selected.includes(iso) ? selected.filter((day) => day !== iso) : [...selected, iso],
            )
          }
          className={`flex size-10 items-center justify-center rounded-full text-sm font-medium ${
            selected.includes(iso)
              ? "bg-(--accent-600) text-white"
              : "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"
          }`}
        >
          {letter}
        </button>
      ))}
    </fieldset>
  );
}

const days1to31 = Array.from({ length: 31 }, (_, index) => index + 1);

/** 31 explicit day buttons: clearer taps than a native select on a phone. */
function DayOfMonthGrid({ value, onChange }: { value: number; onChange: (day: number) => void }) {
  return (
    <div className="w-full py-1">
      <fieldset className="grid min-w-0 grid-cols-7 gap-1" aria-label="Day of month">
        {days1to31.map((day) => (
          <button
            key={day}
            type="button"
            aria-pressed={day === value}
            aria-label={`Day ${day}`}
            onClick={() => onChange(day)}
            className={`h-9 rounded-lg text-sm font-medium ${
              day === value
                ? "bg-(--accent-600) text-white"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300"
            }`}
          >
            {day}
          </button>
        ))}
      </fieldset>
      {value >= 29 && (
        <p className="mt-2 text-xs text-stone-500">Shorter months use their last day.</p>
      )}
    </div>
  );
}
