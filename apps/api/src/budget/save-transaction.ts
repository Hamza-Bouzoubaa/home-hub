import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/client";
import { accounts, categories, payees, transactionLines, transactions } from "../db/schema/budget";
import { isOnBudget } from "./account-types";
import { oneRow } from "./one-row";
import { readyToAssignId, type Tx } from "./ready-to-assign";
import { planLines } from "./transaction-lines";

const nonZeroCents = z
  .number()
  .int()
  .refine((cents) => cents !== 0, "Amount can't be zero");
const optionalText = z
  .string()
  .trim()
  .max(200)
  .nullish()
  .transform((text) => text || null);

export const transactionInput = z.object({
  accountId: z.number().int().positive(),
  date: z.iso.date(),
  /** From `accountId`'s side: negative = money leaving it. */
  amount: nonZeroCents,
  payee: optionalText,
  memo: optionalText,
  status: z.enum(["uncleared", "cleared"]).optional(),
  lines: z
    .array(
      z.object({
        categoryId: z.number().int().positive().nullable(),
        amount: nonZeroCents,
        memo: optionalText,
      }),
    )
    .optional(),
  /** Set for a transfer: the account on the other side. */
  transferAccountId: z.number().int().positive().nullish(),
});

type Row = typeof transactions.$inferSelect;
type Result = { transaction: Row } | { status: 404 | 422; error: string };

/**
 * Creates (no id) or replaces a transaction, with its transfer side when it has one,
 * following the ledger rules. Everything is written in one database transaction.
 */
export function saveTransaction(input: z.infer<typeof transactionInput>, id?: number) {
  return db.transaction(async (tx): Promise<Result> => {
    const existing = id ? await findRow(tx, id) : undefined;
    if (id && !existing) return { status: 404, error: "Transaction not found" };
    const existingOther = existing?.transferId ? await findRow(tx, existing.transferId) : undefined;

    const otherId = input.transferAccountId ?? null;
    if (otherId === input.accountId) return rule("Pick two different accounts");
    const found = await tx
      .select({ id: accounts.id, type: accounts.type })
      .from(accounts)
      .where(inArray(accounts.id, otherId ? [input.accountId, otherId] : [input.accountId]));
    const account = found.find((row) => row.id === input.accountId);
    const otherAccount = otherId ? found.find((row) => row.id === otherId) : null;
    if (!account || otherAccount === undefined) return rule("Account not found");

    const plan = planLines(
      { onBudget: isOnBudget(account.type), amount: input.amount },
      otherAccount && { onBudget: isOnBudget(otherAccount.type), amount: -input.amount },
      input.lines,
      await readyToAssignId(tx),
    );
    if (typeof plan === "string") return rule(plan);

    const categoryIds = [...plan.main, ...plan.other].flatMap((line) =>
      line.categoryId ? [line.categoryId] : [],
    );
    const knownCategories = await tx.$count(categories, inArray(categories.id, categoryIds));
    if (knownCategories !== new Set(categoryIds).size) return rule("Category not found");

    // Transfers show the other account where a payee would be.
    const payeeId = !otherAccount && input.payee ? await payeeIdFor(tx, input.payee) : null;

    // Keep each existing row on its own account: each side is cleared in its own bank.
    const swapped = existingOther?.accountId === input.accountId || existing?.accountId === otherId;
    const [mainRow, otherRow] = swapped ? [existingOther, existing] : [existing, existingOther];

    const shared = { date: input.date, memo: input.memo };
    const main = await writeRow(tx, mainRow?.id, {
      ...shared,
      accountId: input.accountId,
      amount: input.amount,
      payeeId,
      transferId: null,
    });
    let other: Row | undefined;
    if (otherAccount) {
      other = await writeRow(tx, otherRow?.id, {
        ...shared,
        accountId: otherAccount.id,
        amount: -input.amount,
        payeeId: null,
        transferId: main.id,
      });
      await tx
        .update(transactions)
        .set({ transferId: other.id })
        .where(eq(transactions.id, main.id));
    } else if (otherRow) {
      // No longer a transfer.
      await tx.delete(transactions).where(eq(transactions.id, otherRow.id));
    }

    // The cleared tick belongs to the row being edited, or the main side of a new one.
    if (input.status) {
      await tx
        .update(transactions)
        .set({ status: input.status })
        .where(eq(transactions.id, id ?? main.id));
    }

    await tx
      .delete(transactionLines)
      .where(inArray(transactionLines.transactionId, other ? [main.id, other.id] : [main.id]));
    const lines = [
      ...plan.main.map((line) => ({ ...line, transactionId: main.id })),
      ...(other ? plan.other.map((line) => ({ ...line, transactionId: other.id })) : []),
    ];
    if (lines.length) await tx.insert(transactionLines).values(lines);

    // Remember the category for next time; a split has no single category to remember.
    const [onlyLine, ...more] = plan.main;
    if (payeeId && onlyLine?.categoryId && !more.length) {
      await tx
        .update(payees)
        .set({ defaultCategoryId: onlyLine.categoryId })
        .where(eq(payees.id, payeeId));
    }

    return { transaction: main };
  });
}

function rule(error: string) {
  return { status: 422 as const, error };
}

async function findRow(tx: Tx, id: number) {
  const [row] = await tx.select().from(transactions).where(eq(transactions.id, id));
  return row;
}

async function writeRow(tx: Tx, id: number | undefined, values: typeof transactions.$inferInsert) {
  const rows = id
    ? await tx.update(transactions).set(values).where(eq(transactions.id, id)).returning()
    : await tx.insert(transactions).values(values).returning();
  return oneRow(rows);
}

/** Finds the payee by name, creating it the first time it's used. */
async function payeeIdFor(tx: Tx, name: string) {
  const rows = await tx
    .insert(payees)
    .values({ name })
    // A no-op update, so `returning` also gives back an existing payee.
    .onConflictDoUpdate({ target: payees.name, set: { name } })
    .returning({ id: payees.id });
  return oneRow(rows).id;
}
