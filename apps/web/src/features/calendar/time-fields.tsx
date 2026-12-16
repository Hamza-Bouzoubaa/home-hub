import { FieldRow } from "../../components/field-row";
import { Switch } from "../../components/switch";
import { type Draft, timesValid } from "./event-draft";

type TimeFieldsProps = { draft: Draft; onChange: (patch: Partial<Draft>) => void };

const pill =
  "h-9 w-24 min-w-0 rounded-lg bg-stone-100 px-2 text-center text-base font-semibold tabular-nums outline-none focus:ring-2 focus:ring-(--accent-500) sm:text-sm md:w-28 dark:bg-stone-800";

/** "All day", or a start and end time on the same day. Rows of the form's stacked list. */
export function TimeFields({ draft, onChange }: TimeFieldsProps) {
  return (
    <>
      <FieldRow label="All day">
        <span className="ml-auto flex h-12 items-center">
          <Switch
            checked={draft.allDay}
            onChange={(allDay) => onChange({ allDay })}
            label="All day"
            hideLabel
          />
        </span>
      </FieldRow>
      {!draft.allDay && (
        <FieldRow label="Time">
          <span className="ml-auto flex h-12 items-center gap-1.5">
            <input
              type="time"
              required
              aria-label="Starts at"
              value={draft.startTime}
              onChange={(event) => onChange({ startTime: event.target.value })}
              className={pill}
            />
            <span className="text-sm text-stone-500">to</span>
            <input
              type="time"
              required
              aria-label="Ends at"
              value={draft.endTime}
              onChange={(event) => onChange({ endTime: event.target.value })}
              className={pill}
            />
          </span>
        </FieldRow>
      )}
      {!timesValid(draft) && (
        <p className="px-4 py-2 text-xs text-rose-600 dark:text-rose-400">
          It must end after it starts. Overnight events aren't supported yet.
        </p>
      )}
    </>
  );
}
