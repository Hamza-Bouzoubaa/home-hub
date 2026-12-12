import { asc, eq, max } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { categories, categoryGroups } from "../db/schema/budget";
import { idParam, validate } from "../lib/validate";

const isoDate = z.iso.date("Date must look like 2026-12-31");
const targetAmount = z.number().int().positive().max(99_999_999_99);

const target = z.discriminatedUnion("type", [
  z.object({ type: z.literal("monthly"), amount: targetAmount }),
  z.object({ type: z.enum(["yearly", "by_date"]), amount: targetAmount, date: isoDate }),
]);

const categoryFields = z.object({
  name: z.string().trim().min(1).max(60),
  emoji: z.string().trim().min(1).max(16).nullable(),
});

const newCategory = categoryFields.extend({ groupId: z.number().int().positive() });

const categoryPatch = categoryFields
  .extend({ hidden: z.boolean(), target: target.nullable() })
  .partial();

/** The stored columns for a target; null clears it. */
function targetColumns(value: z.infer<typeof target> | null) {
  return {
    targetType: value?.type ?? null,
    targetAmount: value?.amount ?? null,
    targetDate: value && "date" in value ? value.date : null,
  };
}

export const categoryRoutes = new Hono()
  .get("/", async (c) => {
    const [groups, rows] = await Promise.all([
      db.select().from(categoryGroups).orderBy(asc(categoryGroups.sortOrder)),
      db.select().from(categories).orderBy(asc(categories.sortOrder)),
    ]);
    return c.json({
      readyToAssign: rows.find((category) => category.kind === "ready_to_assign") ?? null,
      groups: groups.map((group) => ({
        ...group,
        categories: rows.filter((category) => category.groupId === group.id),
      })),
    });
  })
  .post("/", validate("json", newCategory), async (c) => {
    const fields = c.req.valid("json");
    const [group] = await db
      .select({ id: categoryGroups.id })
      .from(categoryGroups)
      .where(eq(categoryGroups.id, fields.groupId));
    if (!group) return c.json({ error: "Category group not found" }, 404);

    const [last] = await db
      .select({ sortOrder: max(categories.sortOrder) })
      .from(categories)
      .where(eq(categories.groupId, group.id));
    const [category] = await db
      .insert(categories)
      .values({ ...fields, sortOrder: (last?.sortOrder ?? -1) + 1 })
      .returning();
    return c.json(category, 201);
  })
  .patch("/:id", validate("param", idParam), validate("json", categoryPatch), async (c) => {
    const { id } = c.req.valid("param");
    const { target, ...fields } = c.req.valid("json");
    const [existing] = await db.select().from(categories).where(eq(categories.id, id));
    if (!existing) return c.json({ error: "Category not found" }, 404);
    if (existing.kind === "ready_to_assign") {
      return c.json({ error: "Ready to Assign can't be changed" }, 422);
    }
    if (target && existing.kind !== "regular") {
      return c.json({ error: "Only regular categories can have a target" }, 422);
    }

    const [category] = await db
      .update(categories)
      .set({ ...fields, ...(target !== undefined && targetColumns(target)) })
      .where(eq(categories.id, id))
      .returning();
    return c.json(category);
  });
