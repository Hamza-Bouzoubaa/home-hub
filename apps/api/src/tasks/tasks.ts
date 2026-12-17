import { asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { members } from "../db/schema/core";
import { tasks } from "../db/schema/tasks";
import { idParam, isoDate, validate } from "../lib/validate";

const status = z.enum(tasks.status.enumValues, { error: "Choose a valid task status" });
const taskInput = z
  .object({
    title: z.string().trim().min(1, "Enter a task title").max(120),
    description: z
      .string()
      .trim()
      .max(2000)
      .nullish()
      .transform((value) => value || null),
    startsOn: isoDate.nullable().default(null),
    dueOn: isoDate.nullable().default(null),
    assigneeId: z.int32().positive().nullable(),
    status,
  })
  .refine(({ startsOn, dueOn }) => !startsOn || !dueOn || dueOn >= startsOn, {
    message: "The due date can't be before the start date",
    path: ["dueOn"],
  });

// A malformed edit must never be accepted as a status-only move.
const taskPatch = z.union([taskInput, z.strictObject({ status })], {
  error: "Send the full task or just a valid status",
});

async function assigneeProblem(input: z.infer<typeof taskPatch>) {
  if (!("assigneeId" in input) || input.assigneeId === null) return null;
  if (await db.$count(members, eq(members.id, input.assigneeId))) return null;
  return { error: "Choose an existing household member or leave the task unassigned" };
}

export const taskRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(tasks).orderBy(asc(tasks.dueOn), asc(tasks.id));
    return c.json(rows);
  })
  .post("/", validate("json", taskInput), async (c) => {
    const input = c.req.valid("json");
    const problem = await assigneeProblem(input);
    if (problem) return c.json(problem, 422);
    const [row] = await db.insert(tasks).values(input).returning();
    return c.json(row, 201);
  })
  .patch("/:id", validate("param", idParam), validate("json", taskPatch), async (c) => {
    const input = c.req.valid("json");
    const problem = await assigneeProblem(input);
    if (problem) return c.json(problem, 422);
    const [row] = await db
      .update(tasks)
      .set(input)
      .where(eq(tasks.id, c.req.valid("param").id))
      .returning();
    if (!row) return c.json({ error: "Task not found" }, 404);
    return c.json(row);
  })
  .delete("/:id", validate("param", idParam), async (c) => {
    const [row] = await db
      .delete(tasks)
      .where(eq(tasks.id, c.req.valid("param").id))
      .returning({ id: tasks.id });
    if (!row) return c.json({ error: "Task not found" }, 404);
    return c.body(null, 204);
  });
