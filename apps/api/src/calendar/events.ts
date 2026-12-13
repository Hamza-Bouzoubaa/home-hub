import { and, eq, gte, lte } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { checkIns, events } from "../db/schema/calendar";
import { idParam, isoDate, validate } from "../lib/validate";
import { addDays, happensOn, occurrencesFor } from "./expand";
import { summarizeHistory } from "./history";

/** Wall-clock "HH:MM", as the forms send it; Postgres echoes times back as "HH:MM:SS". */
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must look like 18:30");

const eventFields = z.object({
  title: z.string().trim().min(1).max(60),
  memo: z
    .string()
    .trim()
    .max(200)
    .nullish()
    .transform((memo) => memo || null),
  /** null = whole household; set = the member it belongs to. */
  ownerId: z.number().int().positive().nullable(),
  startsOn: isoDate,
});

const repeating = { until: isoDate.nullish() };

/** Each repeat kind carries its own fields, mirroring the DB checks. */
const pattern = z.discriminatedUnion("recurrence", [
  z.object({ recurrence: z.literal("none") }),
  z.object({
    recurrence: z.literal("weekly"),
    weekdays: z.array(z.number().int().min(1).max(7)).min(1, "Pick at least one day"),
    ...repeating,
  }),
  z.object({ recurrence: z.literal("monthly"), ...repeating }),
  z.object({ recurrence: z.literal("yearly"), ...repeating }),
]);

const timing = z.discriminatedUnion("allDay", [
  z.object({ allDay: z.literal(true) }),
  z.object({ allDay: z.literal(false), startTime: time, endTime: time }),
]);

const eventInput = z
  .intersection(eventFields, z.intersection(pattern, timing))
  .refine((input) => input.allDay || input.endTime > input.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  })
  .refine((input) => !("until" in input) || !input.until || input.until >= input.startsOn, {
    message: "The end date can't be before the start date",
    path: ["until"],
  });

/** The stored columns; fields that don't apply are nulled, so a patch replaces fully. */
function ruleColumns(input: z.infer<typeof eventInput>) {
  return {
    title: input.title,
    memo: input.memo,
    ownerId: input.ownerId,
    recurrence: input.recurrence,
    startsOn: input.startsOn,
    until: ("until" in input && input.until) || null,
    weekdays: "weekdays" in input ? [...new Set(input.weekdays)].sort() : null,
    allDay: input.allDay,
    startTime: input.allDay ? null : input.startTime,
    endTime: input.allDay ? null : input.endTime,
  };
}

const checkInInput = z
  .object({
    status: z.enum(checkIns.status.enumValues).nullable(),
    feeling: z.number().int().min(1).max(5).nullable(),
    note: z
      .string()
      .trim()
      .max(280)
      .nullable()
      .transform((note) => note || null),
  })
  // "How was it?" only makes sense for something that happened.
  .refine((input) => input.feeling === null || input.status === "done", {
    message: "A feeling needs the occurrence to be done",
    path: ["feeling"],
  });

const occurrenceParam = idParam.extend({ date: isoDate });

/** "today" comes from the browser: the household's day, whatever the server's time zone. */
const todayQuery = z.object({ today: isoDate });

async function findEvent(id: number) {
  const [event] = await db.select().from(events).where(eq(events.id, id));
  return event;
}

export const eventRoutes = new Hono()
  .post("/", validate("json", eventInput), async (c) => {
    const [row] = await db
      .insert(events)
      .values(ruleColumns(c.req.valid("json")))
      .returning();
    return c.json(row, 201);
  })
  .patch("/:id", validate("param", idParam), validate("json", eventInput), async (c) => {
    const [row] = await db
      .update(events)
      .set(ruleColumns(c.req.valid("json")))
      .where(eq(events.id, c.req.valid("param").id))
      .returning();
    if (!row) return c.json({ error: "Event not found" }, 404);
    return c.json(row);
  })
  .delete("/:id", validate("param", idParam), async (c) => {
    const [row] = await db
      .delete(events)
      .where(eq(events.id, c.req.valid("param").id))
      .returning({ id: events.id });
    if (!row) return c.json({ error: "Event not found" }, 404);
    return c.body(null, 204);
  })
  /** Saves what happened on one occurrence; all fields empty removes the check-in. */
  .put(
    "/:id/check-ins/:date",
    validate("param", occurrenceParam),
    validate("json", checkInInput),
    async (c) => {
      const { id, date } = c.req.valid("param");
      const event = await findEvent(id);
      if (!event) return c.json({ error: "Event not found" }, 404);
      if (!happensOn(event, date))
        return c.json({ error: "The event doesn't happen that day" }, 422);

      const values = c.req.valid("json");
      const where = and(eq(checkIns.eventId, id), eq(checkIns.date, date));
      if (values.status === null && values.feeling === null && values.note === null) {
        await db.delete(checkIns).where(where);
        return c.json(null);
      }
      const [row] = await db
        .insert(checkIns)
        .values({ eventId: id, date, ...values })
        .onConflictDoUpdate({
          target: [checkIns.eventId, checkIns.date],
          set: { ...values, updatedAt: new Date() },
        })
        .returning();
      return c.json(row);
    },
  )
  .get("/:id/history", validate("param", idParam), validate("query", todayQuery), async (c) => {
    const event = await findEvent(c.req.valid("param").id);
    if (!event) return c.json({ error: "Event not found" }, 404);

    const { today } = c.req.valid("query");
    // A year back is plenty for a streak and the recent list.
    const from = addDays(today, -365);
    const rows = await db
      .select()
      .from(checkIns)
      .where(
        and(eq(checkIns.eventId, event.id), gte(checkIns.date, from), lte(checkIns.date, today)),
      );
    const byDay = new Map(
      rows.map(({ date, status, feeling, note }) => [date, { status, feeling, note }]),
    );
    // Check-ins from before the series was edited (other days, earlier start) stay in its history.
    const scheduled = occurrencesFor([event], from, today).map((occurrence) => occurrence.date);
    const days = [...new Set([...scheduled, ...byDay.keys()])].sort();
    return c.json({ event, ...summarizeHistory(days, byDay, today, addDays(today, -30)) });
  });
