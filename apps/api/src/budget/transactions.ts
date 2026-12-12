import { eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client";
import { transactions } from "../db/schema/budget";
import { idParam, validate } from "../lib/validate";
import { saveTransaction, transactionInput } from "./save-transaction";

export const transactionRoutes = new Hono()
  .post("/", validate("json", transactionInput), async (c) => {
    const result = await saveTransaction(c.req.valid("json"));
    if ("error" in result) return c.json({ error: result.error }, result.status);
    return c.json(result.transaction, 201);
  })
  .patch("/:id", validate("param", idParam), validate("json", transactionInput), async (c) => {
    const result = await saveTransaction(c.req.valid("json"), c.req.valid("param").id);
    if ("error" in result) return c.json({ error: result.error }, result.status);
    return c.json(result.transaction);
  })
  .delete("/:id", validate("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const [row] = await db.select().from(transactions).where(eq(transactions.id, id));
    if (!row) return c.json({ error: "Transaction not found" }, 404);
    // Both sides of a transfer go in one statement: each references the other. Lines cascade.
    await db
      .delete(transactions)
      .where(inArray(transactions.id, row.transferId ? [id, row.transferId] : [id]));
    return c.body(null, 204);
  })
  .post("/:id/toggle-cleared", validate("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const [row] = await db.select().from(transactions).where(eq(transactions.id, id));
    if (!row) return c.json({ error: "Transaction not found" }, 404);
    if (row.status === "reconciled") {
      return c.json({ error: "Reconciled transactions are locked" }, 422);
    }
    const [updated] = await db
      .update(transactions)
      .set({ status: row.status === "cleared" ? "uncleared" : "cleared" })
      .where(eq(transactions.id, id))
      .returning();
    return c.json(updated);
  });
