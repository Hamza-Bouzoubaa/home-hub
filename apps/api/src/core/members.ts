import { asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { color, members } from "../db/schema/core";
import { idParam, validate } from "../lib/validate";

const memberFields = z.object({
  name: z.string().trim().min(1).max(40),
  // Sky is the household's own colour (shared calendar events), so no one person wears it.
  color: z.enum(color.enumValues).exclude(["sky"], { error: "Sky is kept for the household" }),
});

export const memberRoutes = new Hono()
  .get("/", async (c) => c.json(await db.select().from(members).orderBy(asc(members.id))))
  .post("/", validate("json", memberFields), async (c) => {
    const [member] = await db.insert(members).values(c.req.valid("json")).returning();
    return c.json(member, 201);
  })
  .patch(
    "/:id",
    validate("param", idParam),
    validate("json", memberFields.partial()),
    async (c) => {
      const [member] = await db
        .update(members)
        .set(c.req.valid("json"))
        .where(eq(members.id, c.req.valid("param").id))
        .returning();
      if (!member) return c.json({ error: "Member not found" }, 404);
      return c.json(member);
    },
  );
