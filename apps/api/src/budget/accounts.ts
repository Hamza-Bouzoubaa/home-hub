import { asc, eq, getTableColumns, isNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import {
  accounts,
  accountType,
  categories,
  transactionLines,
  transactions,
} from "../db/schema/budget";
import { members } from "../db/schema/core";
import { idParam, validate } from "../lib/validate";
import { isOnBudget } from "./account-types";
import { createCardCategory } from "./card-category";
import { oneRow } from "./one-row";
import { readyToAssignId } from "./ready-to-assign";
import { registerFor } from "./register";

const accountFields = z.object({
  name: z.string().trim().min(1).max(60),
  ownerId: z.number().int().positive().nullable(),
  institution: z.string().trim().max(60).nullish(),
});

const newAccount = accountFields.extend({
  type: z.enum(accountType.enumValues),
  openingBalance: z.number().int(),
  openingDate: z.iso.date(),
});

const accountPatch = accountFields.partial().extend({ closedOn: z.iso.date().nullish() });

const listQuery = z.object({ includeClosed: z.enum(["true", "false"]).optional() });

const newValue = z.object({ value: z.number().int(), date: z.iso.date() });

const balance = sql<number>`coalesce(sum(${transactions.amount}), 0)`.mapWith(Number);

async function accountWithBalance(id: number) {
  const [row] = await db
    .select({ ...getTableColumns(accounts), balance })
    .from(accounts)
    .leftJoin(transactions, eq(transactions.accountId, accounts.id))
    .where(eq(accounts.id, id))
    .groupBy(accounts.id);
  return row;
}

export const accountRoutes = new Hono()
  .get("/", validate("query", listQuery), async (c) => {
    const { includeClosed } = c.req.valid("query");
    const rows = await db
      .select({
        ...getTableColumns(accounts),
        owner: { id: members.id, name: members.name, color: members.color },
        balance,
      })
      .from(accounts)
      .leftJoin(members, eq(members.id, accounts.ownerId))
      .leftJoin(transactions, eq(transactions.accountId, accounts.id))
      .where(includeClosed === "true" ? undefined : isNull(accounts.closedOn))
      .groupBy(accounts.id, members.id)
      .orderBy(asc(accounts.sortOrder), asc(accounts.id));
    return c.json(rows.map((row) => ({ ...row, onBudget: isOnBudget(row.type) })));
  })
  .post("/", validate("json", newAccount), async (c) => {
    const { openingBalance, openingDate, ...fields } = c.req.valid("json");
    const account = await db.transaction(async (tx) => {
      const account = oneRow(await tx.insert(accounts).values(fields).returning());
      if (account.type === "credit_card") await createCardCategory(tx, account);
      if (openingBalance !== 0) {
        const opening = oneRow(
          await tx
            .insert(transactions)
            .values({
              accountId: account.id,
              date: openingDate,
              amount: openingBalance,
              kind: "opening_balance",
              // It's the balance the bank shows today.
              status: "cleared",
            })
            .returning(),
        );
        // Money already in an on-budget account is money to assign.
        if (isOnBudget(account.type)) {
          await tx.insert(transactionLines).values({
            transactionId: opening.id,
            categoryId: await readyToAssignId(tx),
            amount: openingBalance,
          });
        }
      }
      return account;
    });
    return c.json(account, 201);
  })
  .patch("/:id", validate("param", idParam), validate("json", accountPatch), async (c) => {
    const { id } = c.req.valid("param");
    const patch = c.req.valid("json");
    const account = await db.transaction(async (tx) => {
      const [account] = await tx.update(accounts).set(patch).where(eq(accounts.id, id)).returning();
      // The card's payment category carries the card's name.
      if (account?.type === "credit_card" && patch.name) {
        await tx
          .update(categories)
          .set({ name: patch.name })
          .where(eq(categories.cardAccountId, id));
      }
      return account;
    });
    if (!account) return c.json({ error: "Account not found" }, 404);
    return c.json(account);
  })
  .post("/:id/value", validate("param", idParam), validate("json", newValue), async (c) => {
    const { id } = c.req.valid("param");
    const { value, date } = c.req.valid("json");
    const account = await accountWithBalance(id);
    if (!account) return c.json({ error: "Account not found" }, 404);
    if (isOnBudget(account.type)) {
      return c.json({ error: "Only tracking accounts have a value to update" }, 422);
    }
    const difference = value - account.balance;
    if (difference === 0) return c.json({ adjustment: null });
    const [adjustment] = await db
      .insert(transactions)
      .values({ accountId: id, date, amount: difference, kind: "adjustment", status: "cleared" })
      .returning();
    return c.json({ adjustment }, 201);
  })
  .get("/:id/transactions", validate("param", idParam), async (c) => {
    const { id } = c.req.valid("param");
    const [account] = await db
      .select({ id: accounts.id })
      .from(accounts)
      .where(eq(accounts.id, id));
    if (!account) return c.json({ error: "Account not found" }, 404);
    return c.json(await registerFor(id));
  });
