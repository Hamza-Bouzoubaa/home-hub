import { parseResponse } from "hono/client";
import { beforeEach, describe, expect, it } from "vitest";
import { resetDb } from "../test/reset-db";
import {
  api,
  balanceOf,
  createAccount,
  postTransaction,
  register,
  type SeededCategories,
  seedCategories,
} from "./ledger-fixtures";

let ids: SeededCategories;

beforeEach(async () => {
  await resetDb();
  ids = await seedCategories();
});

describe("on-budget transactions", () => {
  it("needs lines that add up to the amount", async () => {
    const chequing = await createAccount("Chequing", "chequing", 100_000);

    const noLines = await postTransaction({ accountId: chequing.id, amount: -8_642 });
    const wrongTotal = await postTransaction({
      accountId: chequing.id,
      amount: -8_642,
      lines: [{ categoryId: ids.groceries, amount: -8_000 }],
    });

    expect(noLines.status).toBe(422);
    expect(wrongTotal.status).toBe(422);
    expect(await wrongTotal.json()).toEqual({ error: "The split doesn't add up to the amount" });
    expect(await balanceOf(chequing.id)).toBe(100_000);
  });

  it("saves splits, uncategorized lines and income to Ready to Assign", async () => {
    const chequing = await createAccount("Chequing", "chequing");

    const split = await postTransaction({
      accountId: chequing.id,
      amount: -14_287,
      lines: [
        { categoryId: ids.groceries, amount: -9_670, memo: "food" },
        { categoryId: null, amount: -4_617 },
      ],
    });
    const pay = await postTransaction({
      accountId: chequing.id,
      amount: 341_255,
      payee: "Employer Inc.",
      lines: [{ categoryId: ids.readyToAssign, amount: 341_255 }],
    });

    expect([split.status, pay.status]).toEqual([201, 201]);
    const [payRow, splitRow] = await register(chequing.id);
    expect(splitRow?.lines).toMatchObject([
      { categoryId: ids.groceries, amount: -9_670, memo: "food" },
      { categoryId: null, amount: -4_617, memo: null },
    ]);
    expect(payRow).toMatchObject({ payee: "Employer Inc.", balance: 326_968 });
  });

  it("refuses a category that doesn't exist", async () => {
    const chequing = await createAccount("Chequing", "chequing");

    const res = await postTransaction({
      accountId: chequing.id,
      amount: -100,
      lines: [{ categoryId: 9_999, amount: -100 }],
    });

    expect(res.status).toBe(422);
  });
});

describe("tracking transactions", () => {
  it("have no lines", async () => {
    const tfsa = await createAccount("TFSA", "tfsa");

    const withLines = await postTransaction({
      accountId: tfsa.id,
      amount: 5_000,
      lines: [{ categoryId: ids.groceries, amount: 5_000 }],
    });
    const plain = await postTransaction({ accountId: tfsa.id, amount: 5_000 });

    expect([withLines.status, plain.status]).toEqual([422, 201]);
    expect(await balanceOf(tfsa.id)).toBe(5_000);
  });
});

describe("register", () => {
  it("lists newest first by date, then entry order, with a running balance", async () => {
    const chequing = await createAccount("Chequing", "chequing", 100_000);
    const expense = (payee: string, amount: number, date: string) =>
      postTransaction({
        accountId: chequing.id,
        payee,
        amount,
        date,
        lines: [{ categoryId: ids.groceries, amount }],
      });
    await expense("Metro", -5_000, "2026-12-08");
    await expense("Costco", -10_000, "2026-12-05");
    await expense("Shell", -2_000, "2026-12-08");

    const rows = await register(chequing.id);

    expect(rows.map((row) => [row.payee, row.balance])).toEqual([
      ["Shell", 83_000],
      ["Metro", 85_000],
      ["Costco", 90_000],
      [null, 100_000],
    ]);
  });
});

describe("cleared status", () => {
  it("toggles between uncleared and cleared", async () => {
    const tfsa = await createAccount("TFSA", "tfsa");
    const row = await parseResponse(postTransaction({ accountId: tfsa.id, amount: 100 }));
    const toggle = () =>
      parseResponse(
        api.budget.transactions[":id"]["toggle-cleared"].$post({
          param: { id: String(row.id) },
        }),
      );

    expect(row.status).toBe("uncleared");
    expect((await toggle()).status).toBe("cleared");
    expect((await toggle()).status).toBe("uncleared");
  });
});

describe("payees", () => {
  it("are created on first use and remember the last single category", async () => {
    const chequing = await createAccount("Chequing", "chequing", 100_000);
    const groceries = (amount: number) => ({ categoryId: ids.groceries, amount });

    await postTransaction({
      accountId: chequing.id,
      payee: "Loblaws",
      amount: -100,
      lines: [groceries(-100)],
    });
    await postTransaction({
      accountId: chequing.id,
      payee: "Loblaws",
      amount: -300,
      lines: [groceries(-300)],
    });
    // A split doesn't change the remembered category.
    await postTransaction({
      accountId: chequing.id,
      payee: "Loblaws",
      amount: -300,
      lines: [groceries(-100), { categoryId: ids.dining, amount: -200 }],
    });

    expect(await parseResponse(api.budget.payees.$get())).toMatchObject([
      { name: "Loblaws", defaultCategoryId: ids.groceries },
    ]);
  });
});
