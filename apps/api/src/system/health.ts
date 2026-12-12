import { sql } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client";

export const health = new Hono().get("/", async (c) => {
  try {
    await db.execute(sql`select 1`);
    return c.json({ status: "ok", db: "up" } as const);
  } catch {
    // 503: the API is fine but can't serve its purpose right now.
    return c.json({ status: "degraded", db: "down" } as const, 503);
  }
});
