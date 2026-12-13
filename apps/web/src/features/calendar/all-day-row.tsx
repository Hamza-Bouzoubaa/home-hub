import { EventChip } from "./event-chip";
import type { Occurrence } from "./use-occurrences";
import { WEEK_COLUMNS } from "./week-layout";

type AllDayRowProps = {
  days: string[];
  byDay: Map<string, Occurrence[]>;
  onOpen: (occurrence: Occurrence) => void;
};

/** The strip above the week's hours for events without a time. */
export function AllDayRow({ days, byDay, onOpen }: AllDayRowProps) {
  return (
    <div className={`${WEEK_COLUMNS} border-y border-stone-200 dark:border-stone-800`}>
      <span className="self-center pr-2 text-right text-[11px] text-stone-400">all-day</span>
      {days.map((day) => (
        <div
          key={day}
          className="flex min-h-7.5 min-w-0 flex-col gap-0.5 border-l border-stone-200 px-0.75 py-1 dark:border-stone-800"
        >
          {(byDay.get(day) ?? [])
            .filter(({ event }) => event.allDay)
            .map((occurrence) => (
              <EventChip key={occurrence.event.id} occurrence={occurrence} onOpen={onOpen} />
            ))}
        </div>
      ))}
    </div>
  );
}
