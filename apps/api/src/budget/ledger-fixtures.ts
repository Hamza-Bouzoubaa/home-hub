import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { app } from "../app";
import { db } from "../db/client";
import { categories, categoryGroups } from "../db/schema/budget";
import type { AccountType } from "./account-types";

export const { api } = testClient(app);
export const today = "2026-12-10";

export type SeededCategories = Record<
  "readyToAssign" | "groceries" | "dining" | "retirement",
  number
>;

/** Ready to Assign plus a few categories: what a seeded budget has. Call after resetDb. */
export async function seedCategories(): Promise<SeededCategories> {
  const [readyToAssign] = await db
    .insert(categories)
    .values({ name: "Ready to Assign", kind: "ready_to_assign" })
    .returning();
  const [group] = await db.insert(categoryGroups).values({ name: "Everyday" }).returning();
  const [groceries, dining, retirement] = await db
    .insert(categories)
    .values(["Groceries", "Dining out", "Retirement"].map((name) => ({ name, groupId: group?.id })))
    .returning();
  if (!readyToAssign || !groceries || !dining || !retirement) throw new Error("Seed failed");
  return {
    readyToAssign: readyToAssign.id,
    groceries: groceries.id,
    dining: dining.id,
    retirement: retirement.id,
  };
}

export function createAccount(name: string, type: AccountType, openingBalance = 0) {
  return parseResponse(
    api.budget.accounts.$post({
      json: { name, type, ownerId: null, openingBalance, openingDate: "2026-12-01" },
    }),
  );
}

export function register(accountId: number) {
  return parseResponse(
    api.budget.accounts[":id"].transactions.$get({ param: { id: String(accountId) } }),
  );
}

export async function balanceOf(accountId: number) {
  const accounts = await parseResponse(api.budget.accounts.$get({ query: {} }));
  return accounts.find((account) => account.id === accountId)?.balance;
}

type TransactionInput = Parameters<typeof api.budget.transactions.$post>[0]["json"];
type InputDatedToday = Omit<TransactionInput, "date"> & { date?: string };

export function postTransaction(json: InputDatedToday) {
  return api.budget.transactions.$post({ json: { date: today, ...json } });
}

export function patchTransaction(id: number, json: InputDatedToday) {
  return api.budget.transactions[":id"].$patch({
    param: { id: String(id) },
    json: { date: today, ...json },
  });
}
