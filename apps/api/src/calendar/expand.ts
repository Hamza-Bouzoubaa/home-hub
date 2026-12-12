/** A dated instance of an event rule — what the calendar renders. */
export type Occurrence = {
  eventId: number;
  title: string;
  memo: string | null;
  ownerId: number | null;
  recurrence: "none" | "weekly" | "monthly";
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:MM:SS", as Postgres returns time columns. */
  startTime: string;
  endTime: string;
};

/** The rule fields expansion needs; a select of calendar.events fits structurally. */
export type EventRule = {
  id: number;
  title: string;
  memo: string | null;
  ownerId: number | null;
  recurrence: "none" | "weekly" | "monthly";
  date: string | null;
  weekdays: number[] | null;
  dayOfMonth: number | null;
  startTime: string;
  endTime: string;
};

const MS_PER_DAY = 86_400_000;

/**
 * Midnight UTC of a "YYYY-MM-DD" day. All calendar math stays in UTC:
 * these are wall-clock times, so DST must never move an event.
 */
function utcTime(day: string) {
  return Date.parse(`${day}T00:00:00Z`);
}

/** ISO day of week: 1 = Monday … 7 = Sunday. */
function isoWeekday(timestamp: number) {
  const day = new Date(timestamp).getUTCDay();
  return day === 0 ? 7 : day;
}

function daysInMonth(timestamp: number) {
  const date = new Date(timestamp);
  // Day 0 of the next month is the last day of this one.
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
}

/**
 * Every occurrence of `rules` in [from, to], both ends included ("YYYY-MM-DD"),
 * ordered by date, then start time, then event id.
 */
export function occurrencesFor(rules: EventRule[], from: string, to: string): Occurrence[] {
  const occurrences: Occurrence[] = [];
  for (let timestamp = utcTime(from); timestamp <= utcTime(to); timestamp += MS_PER_DAY) {
    const date = new Date(timestamp);
    const day = date.toISOString().slice(0, 10);
    const weekday = isoWeekday(timestamp);
    const monthDay = date.getUTCDate();
    const monthLength = daysInMonth(timestamp);
    for (const rule of rules) {
      const hits =
        rule.recurrence === "none"
          ? rule.date === day
          : rule.recurrence === "weekly"
            ? (rule.weekdays?.includes(weekday) ?? false)
            : // Monthly clamps to the month's last day: day 31 becomes Feb 28, or Feb 29 in leap years.
              rule.dayOfMonth !== null && monthDay === Math.min(rule.dayOfMonth, monthLength);
      if (!hits) continue;
      occurrences.push({
        eventId: rule.id,
        title: rule.title,
        memo: rule.memo,
        ownerId: rule.ownerId,
        recurrence: rule.recurrence,
        date: day,
        startTime: rule.startTime,
        endTime: rule.endTime,
      });
    }
  }
  return occurrences.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.startTime.localeCompare(b.startTime) ||
      a.eventId - b.eventId,
  );
}
