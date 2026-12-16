import type { events } from "../db/schema/calendar";

/** An event rule as stored. */
export type EventRule = typeof events.$inferSelect;

const MS_PER_DAY = 86_400_000;

/**
 * Midnight UTC of a "YYYY-MM-DD" day. All calendar math stays in UTC:
 * these are wall-clock dates, so DST must never move an event.
 */
function utcTime(day: string) {
  return Date.parse(`${day}T00:00:00Z`);
}

export function addDays(day: string, days: number) {
  return new Date(utcTime(day) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Whether `rule` happens on `day` ("YYYY-MM-DD"), within its starts-on/until window. */
export function happensOn(rule: EventRule, day: string) {
  if (day < rule.startsOn || (rule.until !== null && day > rule.until)) return false;
  const date = new Date(utcTime(day));
  const start = new Date(utcTime(rule.startsOn));
  // Day 0 of the next month is the last day of this one.
  const monthLength = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  // Monthly and yearly repeat on the start's day; shorter months use their last day (31 → Feb 28).
  const onStartDay = date.getUTCDate() === Math.min(start.getUTCDate(), monthLength);

  switch (rule.recurrence) {
    case "none":
      return day === rule.startsOn;
    case "weekly":
      return rule.weekdays?.includes(date.getUTCDay() || 7) ?? false;
    case "monthly":
      return onStartDay;
    case "yearly":
      return onStartDay && date.getUTCMonth() === start.getUTCMonth();
  }
}

/**
 * Every occurrence of `rules` in [from, to], both ends included,
 * ordered by date, all-day first, then start time, then event id.
 */
export function occurrencesFor(rules: EventRule[], from: string, to: string) {
  const occurrences: { event: EventRule; date: string }[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    for (const event of rules) {
      if (happensOn(event, day)) occurrences.push({ event, date: day });
    }
  }
  return occurrences.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      Number(b.event.allDay) - Number(a.event.allDay) ||
      (a.event.startTime ?? "").localeCompare(b.event.startTime ?? "") ||
      a.event.id - b.event.id,
  );
}
