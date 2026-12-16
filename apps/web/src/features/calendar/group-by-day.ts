import type { Occurrence } from "./use-occurrences";

/** Occurrences by their "YYYY-MM-DD" day, keeping the API's order within each day. */
export function groupByDay(occurrences: Occurrence[]) {
  const byDay = new Map<string, Occurrence[]>();
  for (const occurrence of occurrences) {
    const day = byDay.get(occurrence.date);
    if (day) day.push(occurrence);
    else byDay.set(occurrence.date, [occurrence]);
  }
  return byDay;
}
