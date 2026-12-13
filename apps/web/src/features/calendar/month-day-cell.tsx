import { longDate, shortDate } from "./calendar-format";
import { DayDots } from "./day-dots";
import { EventChip } from "./event-chip";
import type { Occurrence } from "./use-occurrences";

/** More than this many and the cell shows one fewer plus "+N more". */
const MAX_CHIPS = 3;

const todayFill =
  "bg-(--accent-600) font-bold text-white dark:bg-(--accent-500) dark:text-stone-950";
const plain = "md:text-stone-700 dark:md:text-stone-300";

/** Phones mark today and the selected day; desktops only today, since a click there adds an event. */
function numberLook(isToday: boolean, isSelected: boolean) {
  if (isToday && isSelected) return todayFill;
  if (isToday) {
    return "font-bold text-(--accent-600) dark:text-(--accent-200) md:bg-(--accent-600) md:text-white dark:md:bg-(--accent-500) dark:md:text-stone-950";
  }
  if (isSelected) {
    return `bg-stone-900 text-white md:bg-transparent dark:bg-stone-100 dark:text-stone-900 dark:md:bg-transparent ${plain}`;
  }
  return plain;
}

type MonthDayCellProps = {
  day: string;
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  occurrences: Occurrence[];
  /** A click on the day itself (not on a chip). */
  onPick: (day: string) => void;
  /** "+N more": the whole day. */
  onMore: (day: string) => void;
  onOpen: (occurrence: Occurrence) => void;
};

/** A day of the month: a number with dots on phones, a cell of chips from 768px. */
export function MonthDayCell(props: MonthDayCellProps) {
  const { day, inMonth, isToday, isSelected, occurrences, onPick, onMore, onOpen } = props;
  const chips = occurrences.length > MAX_CHIPS ? occurrences.slice(0, MAX_CHIPS - 1) : occurrences;
  const more = occurrences.length - chips.length;
  const count = occurrences.length;
  const date = Number(day.slice(8));
  const dim = inMonth ? "" : "opacity-50";

  return (
    <div
      className={`relative flex h-12 flex-col items-center gap-0.5 md:h-auto md:min-h-29 md:items-stretch md:gap-0.75 md:border-t md:border-l md:border-stone-200 md:px-1.25 md:pt-1.5 md:pb-2 md:nth-[7n+1]:border-l-0 md:hover:bg-stone-50 dark:md:border-stone-800 dark:md:hover:bg-white/5 ${inMonth ? "" : "md:bg-stone-50 dark:md:bg-stone-950/40"}`}
    >
      {/* The whole cell is one button; chips sit above it with their own clicks. */}
      <button
        type="button"
        onClick={() => onPick(day)}
        aria-label={`${longDate(day)}, ${count === 0 ? "no" : count} event${count === 1 ? "" : "s"}`}
        aria-pressed={isSelected}
        aria-current={isToday ? "date" : undefined}
        className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-(--accent-500) md:rounded-none"
      />
      <span
        className={`pointer-events-none flex size-8.5 items-center justify-center rounded-full text-[15px] font-medium tabular-nums md:h-6.5 md:w-auto md:min-w-6.5 md:self-start md:px-1 md:text-[13px] md:font-semibold ${dim} ${numberLook(isToday, isSelected)}`}
      >
        <span className="md:hidden">{date}</span>
        <span className="hidden md:inline">{date === 1 ? shortDate(day) : date}</span>
      </span>
      <span className={`pointer-events-none md:hidden ${dim}`}>
        <DayDots occurrences={occurrences} />
      </span>
      <div
        className={`pointer-events-none relative hidden flex-col gap-0.75 *:pointer-events-auto md:flex ${dim}`}
      >
        {chips.map((occurrence) => (
          <EventChip key={occurrence.event.id} occurrence={occurrence} onOpen={onOpen} />
        ))}
        {more > 0 && (
          <button
            type="button"
            onClick={() => onMore(day)}
            className="self-start pl-1.5 text-[11px] font-semibold text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
          >
            +{more} more
          </button>
        )}
      </div>
    </div>
  );
}
