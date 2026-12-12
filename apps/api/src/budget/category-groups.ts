import { eq, max } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { categoryGroups } from "../db/schema/budget";
import { idParam, validate } from "../lib/validate";

const groupFields = z.object({ name: z.string().trim().min(1).max(60) });

export const categoryGroupRoutes = new Hono()
  .post("/", validate("json", groupFields), async (c) => {
    const [last] = await db
      .select({ sortOrder: max(categoryGroups.sortOrder) })
      .from(categoryGroups);
    const [group] = await db
      .insert(categoryGroups)
      .values({ ...c.req.valid("json"), sortOrder: (last?.sortOrder ?? -1) + 1 })
      .returning();
    return c.json(group, 201);
  })
  .patch("/:id", validate("param", idParam), validate("json", groupFields), async (c) => {
    const [group] = await db
      .update(categoryGroups)
      .set(c.req.valid("json"))
      .where(eq(categoryGroups.id, c.req.valid("param").id))
      .returning();
    if (!group) return c.json({ error: "Category group not found" }, 404);
    return c.json(group);
  });
