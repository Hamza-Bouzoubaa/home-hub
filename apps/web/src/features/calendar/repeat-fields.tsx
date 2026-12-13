import { SegmentedControl } from "../../components/segmented-control";
import { weekdayOf } from "./calendar-dates";
import { describeRepeat } from "./calendar-format";
import type { Draft, Recurrence } from "./event-draft";
import { WeekdayPicker } from "./weekday-picker";

const kinds: { value: Recurrence; label: string }[] = [
  { value: "none", label: "Once" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

type RepeatFieldsProps = { draft: Draft; onChange: (patch: Partial<Draft>) => void };

/** How often: once, or weekly on chosen days, or every month or year on the start date. */
export function RepeatFields({ draft, onChange }: RepeatFieldsProps) {
  const { recurrence } = draft;
  return (
    <div className="flex flex-col gap-3">
      <SegmentedControl
        options={kinds}
        value={recurrence}
        onChange={(value) =>
          onChange(
            value === "weekly" && draft.weekdays.length === 0
              ? { recurrence: value, weekdays: [weekdayOf(draft.startsOn)] }
              : { recurrence: value },
          )
        }
      />
      {recurrence === "weekly" && (
        <WeekdayPicker value={draft.weekdays} onChange={(weekdays) => onChange({ weekdays })} />
      )}
      {recurrence === "weekly" && draft.weekdays.length === 0 && (
        <p className="text-xs text-rose-600 dark:text-rose-400">Pick at least one day.</p>
      )}
      {(recurrence === "monthly" || recurrence === "yearly") && draft.startsOn && (
        <p className="px-1 text-xs text-stone-500">{describeRepeat(draft)}</p>
      )}
    </div>
  );
}
