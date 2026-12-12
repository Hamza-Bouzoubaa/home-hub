import { asc, count, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client";
import { payees, transactions } from "../db/schema/budget";

export const payeeRoutes = new Hono().get("/", async (c) => {
  const rows = await db
    .select({ id: payees.id, name: payees.name, defaultCategoryId: payees.defaultCategoryId })
    .from(payees)
    .leftJoin(transactions, eq(transactions.payeeId, payees.id))
    .groupBy(payees.id)
    // The payees used most come first in the picker.
    .orderBy(desc(count(transactions.id)), asc(payees.name));
  return c.json(rows);
});
