import { and, eq, inArray, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { assignments, categories } from "../db/schema/budget";
import { validate } from "../lib/validate";
import { firstDay, month } from "./month";
import type { Tx } from "./ready-to-assign";

const maxCents = 99_999_999_99;
const cents = z.number().int().min(-maxCents).max(maxCents);
/** Ready to Assign has no assignment of its own: taking from it means assigning to the other side. */
const moveEnd = z.union([z.literal("ready_to_assign"), z.number().int().positive()]);

const move = z
  .object({ month, from: moveEnd, to: moveEnd, amount: cents.positive() })
  .refine((body) => body.from !== body.to, "Pick two different places to move money between");

/** Why money can't be assigned to these categories, or null when it can. */
async function assignmentProblem(ids: number[]) {
  const rows = await db
    .select({ kind: categories.kind })
    .from(categories)
    .where(inArray(categories.id, ids));
  if (rows.length < new Set(ids).size) return { error: "Category not found", status: 404 } as const;
  if (rows.some((row) => row.kind === "ready_to_assign")) {
    return { error: "Ready to Assign can't be given money directly", status: 422 } as const;
  }
  return null;
}

async function addToAssignment(tx: Tx, month: string, categoryId: number, delta: number) {
  const key = and(eq(assignments.categoryId, categoryId), eq(assignments.month, firstDay(month)));
  await tx
    .insert(assignments)
    .values({ categoryId, month: firstDay(month), amount: delta })
    .onConflictDoUpdate({
      target: [assignments.categoryId, assignments.month],
      set: { amount: sql`${assignments.amount} + excluded.amount` },
    });
  // A zero assignment is the same as none.
  await tx.delete(assignments).where(and(key, eq(assignments.amount, 0)));
}

export const assignmentRoutes = new Hono()
  .put(
    "/:month/:categoryId",
    validate("param", z.object({ month, categoryId: z.coerce.number().int().positive() })),
    validate("json", z.object({ amount: cents })),
    async (c) => {
      const { month, categoryId } = c.req.valid("param");
      const { amount } = c.req.valid("json");
      const problem = await assignmentProblem([categoryId]);
      if (problem) return c.json({ error: problem.error }, problem.status);

      if (amount === 0) {
        await db
          .delete(assignments)
          .where(
            and(eq(assignments.categoryId, categoryId), eq(assignments.month, firstDay(month))),
          );
      } else {
        await db
          .insert(assignments)
          .values({ categoryId, month: firstDay(month), amount })
          .onConflictDoUpdate({
            target: [assignments.categoryId, assignments.month],
            set: { amount },
          });
      }
      return c.json({ month, categoryId, amount });
    },
  )
  .post("/move", validate("json", move), async (c) => {
    const body = c.req.valid("json");
    const ids = [body.from, body.to].filter((end) => end !== "ready_to_assign");
    const problem = await assignmentProblem(ids);
    if (problem) return c.json({ error: problem.error }, problem.status);

    await db.transaction(async (tx) => {
      if (body.from !== "ready_to_assign") {
        await addToAssignment(tx, body.month, body.from, -body.amount);
      }
      if (body.to !== "ready_to_assign")
        await addToAssignment(tx, body.month, body.to, body.amount);
    });
    return c.json(body);
  });
