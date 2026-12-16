import type { checkIns } from "../db/schema/calendar";

export type CheckIn = Pick<typeof checkIns.$inferSelect, "status" | "feeling" | "note">;

const RECENT_COUNT = 30;

/**
 * Summary of an event's past, for its history sheet.
 * `days` are the event's occurrence days up to and including `today`, oldest first.
 *
 * - streak: consecutive "done" occurrences counting back from the latest. A skip pauses the
 *   streak (doesn't count, doesn't break it); a past occurrence with no status ends it.
 *   Today without a status yet is still open, so it doesn't end the streak.
 * - last30: done out of the occurrences in the last 30 days (today counts once it has a status).
 */
export function summarizeHistory(
  days: string[],
  byDay: Map<string, CheckIn>,
  today: string,
  thirtyDaysAgo: string,
) {
  const settled = days.filter((day) => day < today || byDay.get(day)?.status);

  let streak = 0;
  for (const day of [...settled].reverse()) {
    const status = byDay.get(day)?.status;
    if (status === "done") streak++;
    else if (status !== "skipped") break;
  }

  const lastThirty = settled.filter((day) => day > thirtyDaysAgo);
  return {
    streak,
    last30: {
      done: lastThirty.filter((day) => byDay.get(day)?.status === "done").length,
      total: lastThirty.length,
    },
    recent: days
      .slice(-RECENT_COUNT)
      .reverse()
      .map((date) => ({ date, checkIn: byDay.get(date) ?? null })),
  };
}
