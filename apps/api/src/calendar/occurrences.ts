import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { events } from "../db/schema/calendar";
import { validate } from "../lib/validate";
import { occurrencesFor } from "./expand";

const range = z
  .object({
    from: z.iso.date("Date must look like 2026-12-31"),
    to: z.iso.date("Date must look like 2026-12-31"),
  })
  .refine(({ from, to }) => from <= to, "'from' must be on or before 'to'")
  .refine(
    ({ from, to }) => (Date.parse(to) - Date.parse(from)) / 86_400_000 <= 366,
    "A range can't span more than a year",
  );

export const occurrenceRoutes = new Hono().get("/", validate("query", range), async (c) => {
  const { from, to } = c.req.valid("query");
  const rules = await db.select().from(events);
  return c.json(occurrencesFor(rules, from, to));
});
