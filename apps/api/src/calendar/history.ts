import type { checkIns } from "../db/schema/calendar";
import { addDays, type EventRule, happensOn } from "./expand";

export type CheckIn = Pick<typeof checkIns.$inferSelect, "status" | "feeling" | "note">;

/** Start at the page cursor or the end of the series, not its first occurrence. */
function* scheduledDates(event: EventRule, through: string) {
  const { startsOn, until, recurrence } = event;
  const end = until && until < through ? until : through;
  if (recurrence === "none") {
    if (startsOn <= end) yield startsOn;
    return;
  }
  if (recurrence === "weekly") {
    for (let day = end; day >= startsOn; day = addDays(day, -1)) {
      if (happensOn(event, day)) yield day;
    }
    return;
  }

  // Clamp from the original day each time, so February doesn't shift a March 31 event.
  const start = new Date(startsOn);
  const cursor = new Date(end);
  const yearly = recurrence === "yearly";
  if (yearly) cursor.setUTCMonth(start.getUTCMonth(), 1);
  while (cursor.getUTCFullYear() >= start.getUTCFullYear()) {
    cursor.setUTCMonth(cursor.getUTCMonth() + 1, 0);
    cursor.setUTCDate(Math.min(start.getUTCDate(), cursor.getUTCDate()));
    const date = cursor.toISOString().slice(0, 10);
    if (date < startsOn) return;
    if (date <= end) yield date;
    cursor.setUTCMonth(cursor.getUTCMonth() - (yearly ? 12 : 1), 1);
  }
}

/** Merge newest-first dates and check-ins, including notes left on a previous schedule. */
export function historyEntries(
  event: EventRule,
  through: string,
  rows: (CheckIn & { date: string })[],
  limit: number,
) {
  const dates = scheduledDates(event, through);
  let next = dates.next().value;
  const entries = [];
  let index = 0;
  while (entries.length < limit) {
    const row = rows[index];
    if (next && (!row || next > row.date)) {
      entries.push({ date: next, scheduled: true, checkIn: null });
      next = dates.next().value;
    } else if (row) {
      const { date, ...checkIn } = row;
      entries.push({ date, scheduled: date === next, checkIn });
      if (date === next) next = dates.next().value;
      index++;
    } else break;
  }
  return entries;
}

/** Skips pause a streak. A missing past status ends it, but today is still open. */
export function summarizeHistory(
  entries: { date: string; checkIn: CheckIn | null }[],
  today: string,
) {
  const thirtyDaysAgo = addDays(today, -30);
  const last30 = { done: 0, total: 0 };
  let streak = 0;
  let unbroken = true;
  for (const { date, checkIn } of entries) {
    const status = checkIn?.status;
    if (date === today && !status) continue;
    if (date > thirtyDaysAgo) {
      last30.total++;
      if (status === "done") last30.done++;
    }
    if (!status) unbroken = false;
    if (unbroken && status === "done") streak++;
  }
  return { streak, last30, unbroken };
}
