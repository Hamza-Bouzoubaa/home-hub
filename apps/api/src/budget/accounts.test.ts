import { eq } from "drizzle-orm";
import { parseResponse } from "hono/client";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../db/client";
import { categories, categoryGroups } from "../db/schema/budget";
import { resetDb } from "../test/reset-db";
import {
  api,
  balanceOf,
  createAccount,
  register,
  type SeededCategories,
  seedCategories,
  today,
} from "./ledger-fixtures";

let ids: SeededCategories;

beforeEach(async () => {
  await resetDb();
  ids = await seedCategories();
});

function updateValue(accountId: number, value: number) {
  return api.budget.accounts[":id"].value.$post({
    param: { id: String(accountId) },
    json: { value, date: today },
  });
}

describe("creating accounts", () => {
  it("puts an on-budget opening balance in Ready to Assign", async () => {
    const chequing = await createAccount("Chequing", "chequing", 250_000);

    const [opening] = await register(chequing.id);
    expect(opening).toMatchObject({ kind: "opening_balance", amount: 250_000, status: "cleared" });
    expect(opening?.lines).toMatchObject([{ categoryId: ids.readyToAssign, amount: 250_000 }]);
    expect(await balanceOf(chequing.id)).toBe(250_000);
  });

  it("gives a tracking account's opening balance no category", async () => {
    const tfsa = await createAccount("TFSA", "tfsa", 3_842_055);

    const [opening] = await register(tfsa.id);
    expect(opening).toMatchObject({ kind: "opening_balance", amount: 3_842_055, lines: [] });
  });

  it("records nothing for a zero opening balance", async () => {
    const savings = await createAccount("EQ Savings", "savings");

    expect(await register(savings.id)).toEqual([]);
    expect(await balanceOf(savings.id)).toBe(0);
  });

  it("creates a credit card's payment category in the Credit cards group", async () => {
    const amex = await createAccount("Amex Cobalt", "credit_card", -128_466);
    const visa = await createAccount("CIBC Visa", "credit_card");

    const cardCategories = await db
      .select({ name: categories.name, emoji: categories.emoji, group: categoryGroups.name })
      .from(categories)
      .innerJoin(categoryGroups, eq(categoryGroups.id, categories.groupId))
      .where(eq(categories.kind, "credit_card_payment"));
    expect(cardCategories).toEqual([
      { name: "Amex Cobalt", emoji: "💳", group: "Credit cards" },
      { name: "CIBC Visa", emoji: "💳", group: "Credit cards" },
    ]);
    expect(await db.$count(categoryGroups, eq(categoryGroups.name, "Credit cards"))).toBe(1);
    expect(await balanceOf(amex.id)).toBe(-128_466);
    expect(visa.type).toBe("credit_card");
  });
});

describe("listing accounts", () => {
  it("tells on-budget from tracking and hides closed accounts unless asked", async () => {
    const chequing = await createAccount("Chequing", "chequing", 100_000);
    const card = await createAccount("Amex", "credit_card", -20_000);
    const tfsa = await createAccount("TFSA", "tfsa", 500_000);
    const old = await createAccount("Old savings", "savings", 0);
    await api.budget.accounts[":id"].$patch({
      param: { id: String(old.id) },
      json: { closedOn: today },
    });

    const open = await parseResponse(api.budget.accounts.$get({ query: {} }));
    expect(open.map(({ name, onBudget }) => [name, onBudget])).toEqual([
      ["Chequing", true],
      ["Amex", true],
      ["TFSA", false],
    ]);
    // Net worth is the sum of the open accounts.
    expect(open.reduce((sum, account) => sum + account.balance, 0)).toBe(580_000);

    const all = await parseResponse(api.budget.accounts.$get({ query: { includeClosed: "true" } }));
    expect(all.map((account) => account.id)).toEqual([chequing.id, card.id, tfsa.id, old.id]);
  });
});

describe("updating a tracking account's value", () => {
  it("records the difference as an adjustment", async () => {
    const tfsa = await createAccount("TFSA", "tfsa", 3_842_055);

    expect((await updateValue(tfsa.id, 3_910_500)).status).toBe(201);

    const [adjustment] = await register(tfsa.id);
    expect(adjustment).toMatchObject({ kind: "adjustment", amount: 68_445, lines: [] });
    expect(await balanceOf(tfsa.id)).toBe(3_910_500);
  });

  it("records nothing when the value didn't change", async () => {
    const tfsa = await createAccount("TFSA", "tfsa", 100_000);

    await updateValue(tfsa.id, 100_000);

    expect(await register(tfsa.id)).toHaveLength(1);
  });

  it("refuses on-budget accounts: their balance comes from transactions", async () => {
    const chequing = await createAccount("Chequing", "chequing", 100_000);

    const res = await updateValue(chequing.id, 120_000);

    expect(res.status).toBe(422);
    expect(await balanceOf(chequing.id)).toBe(100_000);
  });
});
