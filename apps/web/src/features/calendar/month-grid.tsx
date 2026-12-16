import { monthGrid } from "./calendar-dates";
import { WEEKDAYS } from "./calendar-format";
import { MonthDayCell } from "./month-day-cell";
import type { Occurrence } from "./use-occurrences";

type MonthGridProps = {
  /** "YYYY-MM" */
  month: string;
  byDay: Map<string, Occurrence[]>;
  today: string;
  selected: string;
  onPick: (day: string) => void;
  onMore: (day: string) => void;
  onOpen: (occurrence: Occurrence) => void;
};

/** The weeks a month touches, Monday first: bare on phones, a card of cells from 768px. */
export function MonthGrid(props: MonthGridProps) {
  const { month, byDay, today, selected, onPick, onMore, onOpen } = props;
  return (
    <div className="grid grid-cols-7 md:overflow-hidden md:rounded-2xl md:bg-white md:shadow-sm md:ring-1 md:ring-stone-900/5 dark:md:bg-stone-900 dark:md:ring-white/10">
      {WEEKDAYS.map((weekday) => (
        <div
          key={weekday.iso}
          className="pb-1 text-center text-[11px] font-semibold text-stone-400 md:px-2.5 md:pt-2.5 md:pb-2 md:text-left md:text-xs md:text-stone-500"
        >
          <span className="md:hidden">{weekday.letter}</span>
          <span className="hidden md:inline">{weekday.short}</span>
        </div>
      ))}
      {monthGrid(month).map(({ day, inMonth }) => (
        <MonthDayCell
          key={day}
          day={day}
          inMonth={inMonth}
          isToday={day === today}
          isSelected={day === selected}
          occurrences={byDay.get(day) ?? []}
          onPick={onPick}
          onMore={onMore}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}
