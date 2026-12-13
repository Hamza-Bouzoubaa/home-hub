import { Card } from "../../components/card";
import { AllDayRow } from "./all-day-row";
import { formatTime, weekdayName } from "./calendar-format";
import { TimeGridColumn } from "./time-grid-column";
import type { Occurrence } from "./use-occurrences";
import { HOUR_HEIGHT, hourRange, isTimed, WEEK_COLUMNS } from "./week-layout";

type TimeGridProps = {
  days: string[];
  byDay: Map<string, Occurrence[]>;
  today: string;
  onOpen: (occurrence: Occurrence) => void;
};

/** The desktop week: day headings, all-day row, then hours down and days across. */
export function TimeGrid({ days, byDay, today, onOpen }: TimeGridProps) {
  const timed = (day: string) => (byDay.get(day) ?? []).filter(isTimed);
  const range = hourRange(days.flatMap(timed));
  // Labels sit on the lines between hours, so the grid's top and bottom edges get none.
  const hours = Array.from(
    { length: range.to - range.from - 1 },
    (_, index) => range.from + 1 + index,
  );

  return (
    <Card className="overflow-hidden">
      <div className={WEEK_COLUMNS}>
        <span />
        {days.map((day) => (
          <div
            key={day}
            className={`flex items-center gap-1.5 px-2 py-2.5 text-xs font-semibold ${day === today ? "text-(--accent-700) dark:text-(--accent-200)" : "text-stone-500"}`}
          >
            {weekdayName(day)}
            <span
              className={`flex size-8 items-center justify-center rounded-full text-lg ${day === today ? "bg-(--accent-600) text-white dark:bg-(--accent-500) dark:text-stone-950" : "text-stone-900 dark:text-stone-100"}`}
            >
              {Number(day.slice(8))}
            </span>
          </div>
        ))}
      </div>
      <AllDayRow days={days} byDay={byDay} onOpen={onOpen} />
      <div className={WEEK_COLUMNS}>
        <div className="relative">
          {hours.map((hour) => (
            <span
              key={hour}
              style={{ top: (hour - range.from) * HOUR_HEIGHT - 7 }}
              className="absolute right-2 text-[11px] text-stone-400"
            >
              {formatTime(`${hour}:00`, { compact: true })}
            </span>
          ))}
        </div>
        {days.map((day) => (
          <TimeGridColumn
            key={day}
            occurrences={timed(day)}
            range={range}
            isToday={day === today}
            onOpen={onOpen}
          />
        ))}
      </div>
    </Card>
  );
}
