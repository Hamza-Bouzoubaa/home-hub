import { FieldRow } from "../../components/field-row";
import { DatePicker } from "../../components/pickers/date-picker";
import { type Draft, untilValid } from "./event-draft";

type DateFieldsProps = { draft: Draft; onChange: (patch: Partial<Draft>) => void };

/** The day it happens (or starts repeating), and for repeats an optional last day. */
export function DateFields({ draft, onChange }: DateFieldsProps) {
  const repeats = draft.recurrence !== "none";
  return (
    <>
      <FieldRow label={repeats ? "Starts on" : "Date"}>
        <DatePicker
          label={repeats ? "Starts on" : "Date"}
          value={draft.startsOn}
          onChange={(startsOn) => onChange({ startsOn })}
        />
      </FieldRow>
      {repeats && (
        <FieldRow label="Until">
          <DatePicker
            label="Until"
            placeholder="No end"
            clearable
            value={draft.until}
            min={draft.startsOn}
            onChange={(until) => onChange({ until })}
          />
        </FieldRow>
      )}
      {!untilValid(draft) && (
        <p className="px-4 py-2 text-xs text-rose-600 dark:text-rose-400">
          The end date can't be before it starts.
        </p>
      )}
    </>
  );
}
