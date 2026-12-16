import { NowLine } from "./now-line";
import { TimeGridEvent } from "./time-grid-event";
import type { Occurrence } from "./use-occurrences";
import { cascade, HOUR_HEIGHT, type HourRange, type TimedOccurrence } from "./week-layout";

type TimeGridColumnProps = {
  occurrences: TimedOccurrence[];
  range: HourRange;
  isToday: boolean;
  onOpen: (occurrence: Occurrence) => void;
};

/** One day of the time grid: hour lines, its timed occurrences, and the now line if today. */
export function TimeGridColumn({ occurrences, range, isToday, onOpen }: TimeGridColumnProps) {
  return (
    <div
      style={{
        height: (range.to - range.from) * HOUR_HEIGHT,
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${HOUR_HEIGHT - 1}px, var(--hour-line) ${HOUR_HEIGHT - 1}px ${HOUR_HEIGHT}px)`,
      }}
      // w-full: without it WebKit can widen the column to the whole grid when a block or the
      // now line is added after the first render.
      className={`relative w-full border-l border-stone-200 [--hour-line:var(--color-stone-200)] dark:border-stone-800 dark:[--hour-line:var(--color-stone-800)] ${isToday ? "bg-(--accent-50) dark:bg-(--accent-500)/5" : ""}`}
    >
      {cascade(occurrences).map((box) => (
        <TimeGridEvent key={box.occurrence.event.id} box={box} from={range.from} onOpen={onOpen} />
      ))}
      {isToday && <NowLine range={range} />}
    </div>
  );
}
