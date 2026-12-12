import { eq } from "drizzle-orm";
import { db } from "../db/client";
import {
  accounts,
  type accountType,
  assignments,
  categories,
  categoryGroups,
  transactionLines,
  transactions,
} from "../db/schema/budget";

/** Inserts budget rows directly, so plan tests don't depend on the accounts and transactions API. */

export async function addCategory(
  values: Partial<typeof categories.$inferInsert> & { name: string },
) {
  const [row] = await db.insert(categories).values(values).returning();
  if (!row) throw new Error("insert failed");
  return row.id;
}

export async function addGroup(name = "Everyday") {
  const [row] = await db.insert(categoryGroups).values({ name }).returning();
  if (!row) throw new Error("insert failed");
  return row.id;
}

export async function addAccount(
  type: (typeof accountType.enumValues)[number],
  name: string = type,
) {
  const [row] = await db.insert(accounts).values({ name, type }).returning();
  if (!row) throw new Error("insert failed");
  return row.id;
}

/** A transaction whose amount is the sum of its lines: [categoryId, cents][]. */
export async function addTransaction(accountId: number, date: string, lines: [number, number][]) {
  const amount = lines.reduce((sum, [, cents]) => sum + cents, 0);
  const [row] = await db.insert(transactions).values({ accountId, date, amount }).returning();
  if (!row) throw new Error("insert failed");
  await db
    .insert(transactionLines)
    .values(
      lines.map(([categoryId, cents]) => ({ transactionId: row.id, categoryId, amount: cents })),
    );
  return row.id;
}

/** Two linked transactions with no lines, like paying a credit card from chequing. */
export async function addTransfer(fromId: number, toId: number, date: string, cents: number) {
  const [out] = await db
    .insert(transactions)
    .values({ accountId: fromId, date, amount: -cents })
    .returning();
  if (!out) throw new Error("insert failed");
  const [into] = await db
    .insert(transactions)
    .values({ accountId: toId, date, amount: cents, transferId: out.id })
    .returning();
  await db.update(transactions).set({ transferId: into?.id }).where(eq(transactions.id, out.id));
}

export async function addAssignment(categoryId: number, month: string, amount: number) {
  await db.insert(assignments).values({ categoryId, month: `${month}-01`, amount });
}
