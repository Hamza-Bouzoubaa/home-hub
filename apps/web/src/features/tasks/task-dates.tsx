import { todayIso } from "../../lib/dates";
import type { Task } from "./use-tasks";

// Dates have no time zone. Format in UTC so a deadline never slips into the previous day.
function shortDate(day: string, today: string) {
  return new Date(day).toLocaleDateString("en-CA", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  });
}

export function TaskDates({ task }: { task: Task }) {
  const { startsOn, dueOn, status } = task;
  if (!startsOn && !dueOn) return null;
  const today = todayIso();
  const overdue = status !== "done" && dueOn && dueOn < today;
  const due = dueOn === today ? "today" : dueOn && shortDate(dueOn, today);

  return (
    <span
      className={`flex items-center gap-1 text-xs ${overdue ? "font-medium text-rose-700 dark:text-rose-300" : "text-stone-500 dark:text-stone-400"}`}
    >
      <svg
        aria-hidden="true"
        width="13"
        height="13"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      >
        <rect x="2" y="3.5" width="12" height="11" rx="2" />
        <path d="M5 2v3m6-3v3M2 7h12" />
      </svg>
      {overdue && "Overdue"}
      {startsOn && startsOn !== dueOn && (
        <time dateTime={startsOn}>
          {due ? "" : "Starts "}
          {shortDate(startsOn, today)}
        </time>
      )}
      {dueOn && (
        <time dateTime={dueOn}>
          {startsOn && startsOn !== dueOn ? "– " : overdue ? "" : "Due "}
          {due}
        </time>
      )}
    </span>
  );
}
