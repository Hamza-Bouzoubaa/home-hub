import { asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { events } from "../db/schema/calendar";
import { idParam, validate } from "../lib/validate";

/** Wall-clock "HH:MM", as the forms send it; Postgres echoes times back as "HH:MM:SS". */
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must look like 18:30");
const isoDate = z.iso.date("Date must look like 2026-12-31");
const weekday = z.number().int().min(1).max(7, "Weekday must be 1 (Mon) through 7 (Sun)");
const dayOfMonth = z.number().int().min(1).max(31, "Day of month must be 1 through 31");

const eventFields = z.object({
  title: z.string().trim().min(1).max(60),
  memo: z
    .string()
    .trim()
    .max(200)
    .nullish()
    .transform((memo) => memo || null),
  /** null = whole household; set = the member it belongs to. */
  ownerId: z.number().int().positive().nullish(),
  startTime: time,
  endTime: time,
});

/** The shape mirrors the DB checks: each recurrence carries its own pattern fields. */
const eventInput = z
  .discriminatedUnion("recurrence", [
    eventFields.extend({ recurrence: z.literal("none"), date: isoDate }),
    eventFields.extend({ recurrence: z.literal("weekly"), weekdays: z.array(weekday).min(1) }),
    eventFields.extend({ recurrence: z.literal("monthly"), dayOfMonth }),
  ])
  .refine((input) => input.endTime > input.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

/** The stored columns for a rule; pattern fields that don't apply are nulled, so a patch replaces fully. */
function ruleColumns(input: z.infer<typeof eventInput>) {
  return {
    title: input.title,
    memo: input.memo,
    ownerId: input.ownerId ?? null,
    recurrence: input.recurrence,
    date: "date" in input ? input.date : null,
    weekdays: "weekdays" in input ? input.weekdays : null,
    dayOfMonth: "dayOfMonth" in input ? input.dayOfMonth : null,
    startTime: input.startTime,
    endTime: input.endTime,
  };
}

export const eventRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(events).orderBy(asc(events.title), asc(events.id));
    return c.json(rows);
  })
  .post("/", validate("json", eventInput), async (c) => {
    const [row] = await db
      .insert(events)
      .values(ruleColumns(c.req.valid("json")))
      .returning();
    return c.json(row, 201);
  })
  .patch("/:id", validate("param", idParam), validate("json", eventInput), async (c) => {
    const { id } = c.req.valid("param");
    const [row] = await db
      .update(events)
      .set(ruleColumns(c.req.valid("json")))
      .where(eq(events.id, id))
      .returning();
    if (!row) return c.json({ error: "Event not found" }, 404);
    return c.json(row);
  })
  .delete("/:id", validate("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const [row] = await db.delete(events).where(eq(events.id, id)).returning({ id: events.id });
    if (!row) return c.json({ error: "Event not found" }, 404);
    return c.body(null, 204);
  });
