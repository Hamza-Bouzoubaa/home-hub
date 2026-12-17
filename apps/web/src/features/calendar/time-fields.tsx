import { FieldRow } from "../../components/field-row";
import { TimePicker } from "../../components/pickers/time-picker";
import { Switch } from "../../components/switch";
import { type Draft, timesValid } from "./event-draft";

type TimeFieldsProps = { draft: Draft; onChange: (patch: Partial<Draft>) => void };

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
          <div className="flex min-h-12 w-full flex-wrap items-center gap-1.5">
            <TimePicker
              label="Starts at"
              value={draft.startTime}
              onChange={(startTime) => onChange({ startTime })}
            />
            <span className="text-sm text-stone-500">to</span>
            <TimePicker
              label="Ends at"
              value={draft.endTime}
              onChange={(endTime) => onChange({ endTime })}
            />
          </div>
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
