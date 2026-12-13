import { minutesOf } from "./calendar-dates";
import type { Occurrence } from "./use-occurrences";

/** Pixels per hour on the week's time grid. */
export const HOUR_HEIGHT = 40;

/** The time grid's columns: hour labels, then the 7 days. */
export const WEEK_COLUMNS = "grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]";

export type TimedOccurrence = Occurrence & {
  event: Occurrence["event"] & { startTime: string; endTime: string };
};

export function isTimed(occurrence: Occurrence): occurrence is TimedOccurrence {
  const { allDay, startTime, endTime } = occurrence.event;
  return !allDay && startTime !== null && endTime !== null;
}

/** First and last hour of the grid (0–24). */
export type HourRange = { from: number; to: number };

/** The hours to draw: 7 am to 10 pm, widened to fit anything earlier or later. */
export function hourRange(occurrences: TimedOccurrence[]): HourRange {
  let from = 7;
  let to = 22;
  for (const { event } of occurrences) {
    from = Math.min(from, Math.floor(minutesOf(event.startTime) / 60));
    to = Math.max(to, Math.ceil(minutesOf(event.endTime) / 60));
  }
  return { from, to };
}

/** An occurrence's place in its day column: minutes since midnight, and its cascade step. */
export type Box = { occurrence: TimedOccurrence; start: number; end: number; depth: number };

/**
 * Where one day's occurrences sit. Overlaps cascade: each one shifts right by one step per
 * earlier occurrence still running when it starts (at most 2), so every title stays readable.
 */
export function cascade(occurrences: TimedOccurrence[]) {
  const boxes: Box[] = [];
  // The API sends a day's occurrences by start time, so earlier ones are already placed.
  for (const occurrence of occurrences) {
    const start = minutesOf(occurrence.event.startTime);
    const end = minutesOf(occurrence.event.endTime);
    const running = boxes.filter((box) => box.end > start).length;
    boxes.push({ occurrence, start, end, depth: Math.min(running, 2) });
  }
  return boxes;
}
