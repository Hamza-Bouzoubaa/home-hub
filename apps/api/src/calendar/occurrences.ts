import { and, gte, isNull, lte, or } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { checkIns, events } from "../db/schema/calendar";
import { isoDate, validate } from "../lib/validate";
import { addDays, occurrencesFor } from "./expand";

const range = z
  .object({ from: isoDate, to: isoDate })
  .refine(({ from, to }) => from <= to, "'from' must be on or before 'to'")
  .refine(({ from, to }) => to <= addDays(from, 365), "A range can't span more than a year");

/** Every occurrence in the range, each with its event and its check-in (or null). */
export const occurrenceRoutes = new Hono().get("/", validate("query", range), async (c) => {
  const { from, to } = c.req.valid("query");
  const [rules, rows] = await Promise.all([
    db
      .select()
      .from(events)
      .where(and(lte(events.startsOn, to), or(isNull(events.until), gte(events.until, from)))),
    db
      .select()
      .from(checkIns)
      .where(and(gte(checkIns.date, from), lte(checkIns.date, to))),
  ]);
  const byKey = new Map(rows.map((row) => [`${row.eventId}:${row.date}`, row]));
  return c.json(
    occurrencesFor(rules, from, to).map(({ event, date }) => {
      const checkIn = byKey.get(`${event.id}:${date}`);
      return {
        event,
        date,
        checkIn: checkIn
          ? { status: checkIn.status, feeling: checkIn.feeling, note: checkIn.note }
          : null,
      };
    }),
  );
});
