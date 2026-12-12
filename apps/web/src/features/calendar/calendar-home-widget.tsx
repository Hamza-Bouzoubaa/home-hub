import { Link } from "@tanstack/react-router";
import { Skeleton } from "../../components/skeleton";
import { todayIso } from "../../lib/dates";
import { useMembers } from "../household/use-members";
import { addDays, formatTime, weekdayOf, weekdayShort } from "./calendar-dates";
import { useOccurrences } from "./use-occurrences";

/** Calendar's card on Home: what's on today, or what's next. */
export function CalendarHomeWidget() {
  const today = todayIso();
  const { data: occurrences, isPending, isError } = useOccurrences(today, addDays(today, 6));
  const { data: members = [] } = useMembers();

  if (isPending) return <Skeleton className="h-16" />;
  if (isError) return <p className="text-sm text-stone-500">Couldn't load the calendar.</p>;

  const todays = occurrences?.filter((occurrence) => occurrence.date === today) ?? [];
  const [first] = todays;
  const next = occurrences?.find((occurrence) => occurrence.date > today);

  if (first) {
    const owner =
      first.ownerId === null ? undefined : members.find((member) => member.id === first.ownerId);
    return (
      <div className="flex flex-col gap-1">
        <p className="text-xs text-stone-500">Today</p>
        <p className="text-sm">
          <span className="tabular-nums text-stone-500">{formatTime(first.startTime)}</span>
          {" · "}
          <span className="font-medium">{first.title}</span>
          {owner && ` (${owner.name})`}
        </p>
        {todays.length > 1 && (
          <p className="text-sm text-stone-500">+{todays.length - 1} more today</p>
        )}
      </div>
    );
  }

  if (next) {
    const dayLabel =
      next.date === addDays(today, 1) ? "Tomorrow" : weekdayShort(weekdayOf(next.date));
    return (
      <div className="flex flex-col gap-1">
        <p className="text-xs text-stone-500">Next up</p>
        <p className="text-sm text-stone-500">
          {dayLabel} ·{" "}
          <span className="font-medium text-stone-700 dark:text-stone-300">{next.title}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-sm text-stone-500">Nothing on the calendar yet.</p>
      {/* relative: sits above the card-wide link to Calendar. */}
      <Link to="/calendar" className="relative text-sm font-medium text-sky-700 dark:text-sky-300">
        + Add an event
      </Link>
    </div>
  );
}
