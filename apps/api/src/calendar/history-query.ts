import { and, desc, eq, lte } from "drizzle-orm";
import { db } from "../db/client";
import { checkIns } from "../db/schema/calendar";
import { addDays, type EventRule } from "./expand";
import { historyEntries, summarizeHistory } from "./history";

const PAGE_SIZE = 30;

async function batch(event: EventRule, through: string, limit: number) {
  const { eventId, date, status, feeling, note } = checkIns;
  const rows = await db
    .select({ date, status, feeling, note })
    .from(checkIns)
    .where(and(eq(eventId, event.id), lte(date, through)))
    .orderBy(desc(date))
    .limit(limit);
  return {
    entries: historyEntries(event, through, rows, limit),
    hasCheckIns: rows.length > 0,
  };
}

export async function eventHistory(event: EventRule, today: string, before?: string) {
  // The cursor moves only the list. Stats and the strip stay anchored to today.
  const [latest, older, checkInCount] = await Promise.all([
    batch(event, today, PAGE_SIZE + 1),
    before && before <= today ? batch(event, addDays(before, -1), PAGE_SIZE + 1) : null,
    db.$count(checkIns, eq(checkIns.eventId, event.id)),
  ]);
  const page = (older ?? latest).entries;
  const recent = page.slice(0, PAGE_SIZE);
  const nextBefore = page.length > PAGE_SIZE ? (recent.at(-1)?.date ?? null) : null;

  // A day contributes at most one entry, so the first page covers all of last30.
  // Only an unbroken streak needs more history. Never retain the entire run.
  const summary = summarizeHistory(latest.entries, today);
  let streak = summary.streak;
  let oldest = summary.unbroken ? latest.entries[PAGE_SIZE] : undefined;
  const chunkSize = 256;
  while (oldest) {
    const { entries } = await batch(event, addDays(oldest.date, -1), chunkSize);
    const more = summarizeHistory(entries, today);
    streak += more.streak;
    oldest = more.unbroken ? entries[chunkSize - 1] : undefined;
  }
  const { last30 } = summary;
  return { streak, last30, recent, nextBefore, hasCheckIns: latest.hasCheckIns, checkInCount };
}
