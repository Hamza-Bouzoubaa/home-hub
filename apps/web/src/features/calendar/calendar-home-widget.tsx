import { Link } from "@tanstack/react-router";
import { Skeleton } from "../../components/skeleton";
import { todayIso } from "../../lib/dates";
import { addDays, minutesOf } from "./calendar-dates";
import { weekdayDate, weekdayName } from "./calendar-format";
import { HomeWidgetRow } from "./home-widget-row";
import { useNow } from "./use-now";
import { useOccurrences } from "./use-occurrences";

const SHOWN_TODAY = 3;
const LOOK_AHEAD_DAYS = 14;
const label = "text-xs text-stone-500";

/** "now", "in 25 min" or "in 3 h" until something starts. */
function startsIn(minutes: number) {
  if (minutes <= 0) return "now";
  return minutes < 60 ? `in ${minutes} min` : `in ${Math.round(minutes / 60)} h`;
}

/** Calendar's card on Home: today's plans, then the next thing after today. */
export function CalendarHomeWidget() {
  const today = todayIso();
  const now = useNow();
  const { data, isPending, isError } = useOccurrences(today, addDays(today, LOOK_AHEAD_DAYS));

  if (isPending) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-7" />
        <Skeleton className="h-7" />
      </div>
    );
  }
  if (isError) return <p className="text-sm text-stone-500">Couldn't load the calendar.</p>;
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm text-stone-500">Nothing coming up</p>
        {/* relative: sits above the card-wide link to Calendar. */}
        <Link
          to="/calendar"
          className="relative text-sm font-medium text-sky-700 dark:text-sky-300"
        >
          + Add an event
        </Link>
      </div>
    );
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const todays = data.filter((occurrence) => occurrence.date === today);
  const isOver = ({ event }: (typeof todays)[number]) =>
    event.endTime !== null && minutesOf(event.endTime) <= nowMinutes;
  const upcoming = todays.find((occurrence) => occurrence.event.startTime && !isOver(occurrence));
  const next = data.find((occurrence) => occurrence.date > today);
  const nextDay =
    next &&
    (next.date === addDays(today, 1)
      ? "Tomorrow"
      : next.date < addDays(today, 7)
        ? weekdayName(next.date, "name")
        : weekdayDate(next.date));

  return (
    <div className="flex flex-col gap-1">
      <p className={label}>Today</p>
      {todays.length === 0 && (
        <p className="text-sm font-semibold text-stone-500">Nothing planned ☀️</p>
      )}
      <ul>
        {todays.slice(0, SHOWN_TODAY).map((occurrence) => (
          <HomeWidgetRow
            key={occurrence.event.id}
            occurrence={occurrence}
            past={isOver(occurrence)}
            soon={
              occurrence === upcoming && occurrence.event.startTime
                ? startsIn(minutesOf(occurrence.event.startTime) - nowMinutes)
                : undefined
            }
          />
        ))}
      </ul>
      {todays.length > SHOWN_TODAY && <p className={label}>+{todays.length - SHOWN_TODAY} more</p>}
      {next && (
        <>
          <p className={`${label} mt-1 border-t border-stone-100 pt-2 dark:border-stone-800`}>
            Next up · {nextDay}
          </p>
          <ul>
            <HomeWidgetRow occurrence={next} />
          </ul>
        </>
      )}
    </div>
  );
}
