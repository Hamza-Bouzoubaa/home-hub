import { weekdayOf } from "./calendar-dates";
import type { CalendarEvent } from "./use-occurrences";

export const WEEKDAYS = [
  { iso: 1, letter: "M", short: "Mon", name: "Monday" },
  { iso: 2, letter: "T", short: "Tue", name: "Tuesday" },
  { iso: 3, letter: "W", short: "Wed", name: "Wednesday" },
  { iso: 4, letter: "T", short: "Thu", name: "Thursday" },
  { iso: 5, letter: "F", short: "Fri", name: "Friday" },
  { iso: 6, letter: "S", short: "Sat", name: "Saturday" },
  { iso: 7, letter: "S", short: "Sun", name: "Sunday" },
] as const;

/** Formats a "YYYY-MM-DD" day in local time (parsing the string directly would mean UTC). */
function formatDay(day: string, options: Intl.DateTimeFormatOptions) {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString("en-CA", options);
}

/** "Saturday, December 12". */
export function longDate(day: string) {
  return formatDay(day, { weekday: "long", month: "long", day: "numeric" });
}

/** "Dec 12". */
export function shortDate(day: string) {
  return formatDay(day, { month: "short", day: "numeric" });
}

/** "Sat, Dec 12". */
export function weekdayDate(day: string) {
  return formatDay(day, { weekday: "short", month: "short", day: "numeric" });
}

/** "9:00 am", or "9am" / "6:30pm" when `compact` (month chips). Seconds are dropped. */
export function formatTime(time: string, { compact = false } = {}) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const hour = hours % 12 || 12;
  const meridiem = hours < 12 ? "am" : "pm";
  const minute = String(minutes).padStart(2, "0");
  if (compact) return minutes ? `${hour}:${minute}${meridiem}` : `${hour}${meridiem}`;
  return `${hour}:${minute} ${meridiem}`;
}

/**
 * "7:30 – 8:30 pm"; both meridiems when they differ ("11:30 am – 1:00 pm").
 * `compact` drops ":00" for narrow week-grid blocks: "9 am – 5 pm", "12 – 1:30 pm".
 */
export function formatTimeRange(start: string, end: string, { compact = false } = {}) {
  const format = (time: string) => {
    const full = formatTime(time);
    return compact ? full.replace(":00", "") : full;
  };
  const sameHalf = start < "12" === end < "12";
  const from = format(start);
  return `${sameHalf ? from.slice(0, -3) : from} – ${format(end)}`;
}

/** "Sat" or "Saturday" for a "YYYY-MM-DD" day. */
export function weekdayName(day: string, form: "short" | "name" = "short") {
  return WEEKDAYS[weekdayOf(day) - 1]?.[form] ?? "";
}

/** "Dec 7 – 13", "Dec 29 – Jan 4"; the year is added when it isn't this year. */
export function weekLabel(start: string, end: string) {
  const to = start.slice(0, 7) === end.slice(0, 7) ? String(Number(end.slice(8))) : shortDate(end);
  const label = `${shortDate(start)} – ${to}`;
  return start.slice(0, 4) === String(new Date().getFullYear())
    ? label
    : `${label}, ${start.slice(0, 4)}`;
}

/** [1,2,3,4,5] → "Mon–Fri", [1,3,5] → "Mon, Wed, Fri". */
function weekdayRuns(weekdays: number[]) {
  const runs: [number, number][] = [];
  for (const day of [...weekdays].sort()) {
    const last = runs.at(-1);
    if (last && day === last[1] + 1) last[1] = day;
    else runs.push([day, day]);
  }
  const short = (iso: number) => WEEKDAYS[iso - 1]?.short ?? "";
  return runs
    .map(([from, to]) => (from === to ? short(from) : `${short(from)}–${short(to)}`))
    .join(", ");
}

function ordinal(day: number) {
  const suffix = day % 100 >= 11 && day % 100 <= 13 ? "th" : ["st", "nd", "rd"][(day % 10) - 1];
  return `${day}${suffix ?? "th"}`;
}

/**
 * "Every Mon–Fri", "Every month on the 15th", "Every year on Dec 10", or null for one-offs.
 * `short` fits list rows: "Mon–Fri", "Monthly on the 15th", "Yearly on Dec 10".
 */
export function describeRepeat(
  event: Pick<CalendarEvent, "recurrence" | "weekdays" | "startsOn">,
  { short = false } = {},
) {
  switch (event.recurrence) {
    case "none":
      return null;
    case "weekly": {
      const days = event.weekdays?.length === 7 ? "day" : weekdayRuns(event.weekdays ?? []);
      return short ? (days === "day" ? "Every day" : days) : `Every ${days}`;
    }
    case "monthly":
      return `${short ? "Monthly" : "Every month"} on the ${ordinal(Number(event.startsOn.slice(8)))}`;
    case "yearly":
      return `${short ? "Yearly" : "Every year"} on ${shortDate(event.startsOn)}`;
  }
}
