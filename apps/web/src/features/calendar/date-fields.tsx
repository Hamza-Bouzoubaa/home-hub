import { Button } from "../../components/button";
import { FieldRow } from "../../components/field-row";
import { type Draft, untilValid } from "./event-draft";
import { FieldInput } from "./field-input";

type DateFieldsProps = { draft: Draft; onChange: (patch: Partial<Draft>) => void };

/** The day it happens (or starts repeating), and for repeats an optional last day. */
export function DateFields({ draft, onChange }: DateFieldsProps) {
  const repeats = draft.recurrence !== "none";
  return (
    <>
      <FieldRow label={repeats ? "Starts on" : "Date"}>
        <FieldInput
          type="date"
          required
          aria-label={repeats ? "Starts on" : "Date"}
          value={draft.startsOn}
          onChange={(event) => onChange({ startsOn: event.target.value })}
        />
      </FieldRow>
      {repeats && (
        <FieldRow label="Until">
          {draft.until ? (
            <>
              <FieldInput
                type="date"
                aria-label="Until"
                value={draft.until}
                min={draft.startsOn}
                onChange={(event) => onChange({ until: event.target.value })}
              />
              <Button variant="ghost" onClick={() => onChange({ until: "" })}>
                No end
              </Button>
            </>
          ) : (
            // An empty date input shows a date-like placeholder, so "no end" is spelled out.
            <Button
              variant="ghost"
              onClick={() => onChange({ until: draft.startsOn })}
              className="ml-auto"
            >
              Never <span className="text-stone-400">· set an end</span>
            </Button>
          )}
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
