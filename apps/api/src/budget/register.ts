import { desc, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "../db/client";
import { accounts, payees, transactionLines, transactions } from "../db/schema/budget";

const counterpart = alias(transactions, "counterpart");
const counterpartAccount = alias(accounts, "counterpart_account");

/**
 * An account's transactions, newest first, each with its running balance and lines.
 * Transfers carry the other side's account and lines, so either side can be edited.
 */
export async function registerFor(accountId: number) {
  const order = sql`${transactions.date}, ${transactions.createdAt}, ${transactions.id}`;
  const rows = await db
    .select({
      ...getTableColumns(transactions),
      payee: payees.name,
      transferAccount: { id: counterpartAccount.id, name: counterpartAccount.name },
      balance: sql<number>`sum(${transactions.amount}) over (order by ${order})`.mapWith(Number),
    })
    .from(transactions)
    .leftJoin(payees, eq(payees.id, transactions.payeeId))
    .leftJoin(counterpart, eq(counterpart.id, transactions.transferId))
    .leftJoin(counterpartAccount, eq(counterpartAccount.id, counterpart.accountId))
    .where(eq(transactions.accountId, accountId))
    .orderBy(desc(transactions.date), desc(transactions.createdAt), desc(transactions.id));

  const ids = rows.flatMap((row) => (row.transferId ? [row.id, row.transferId] : [row.id]));
  const lines = ids.length
    ? await db.select().from(transactionLines).where(inArray(transactionLines.transactionId, ids))
    : [];

  return rows.map((row) => ({
    ...row,
    lines: lines.filter((line) => line.transactionId === row.id),
    transferLines: lines.filter((line) => line.transactionId === row.transferId),
  }));
}
