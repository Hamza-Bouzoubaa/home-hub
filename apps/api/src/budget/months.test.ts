import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { resetDb } from "../test/reset-db";
import {
  addAccount,
  addAssignment,
  addCategory,
  addGroup,
  addTransaction,
  addTransfer,
} from "./plan-test-data";

const { api } = testClient(app);

async function getMonth(month: string) {
  return parseResponse(api.budget.months[":month"].$get({ param: { month } }));
}

async function numbersOf(month: string, categoryId: number) {
  const { groups } = await getMonth(month);
  const category = groups.flatMap((group) => group.categories).find(({ id }) => id === categoryId);
  return (
    category && {
      assigned: category.assigned,
      activity: category.activity,
      available: category.available,
    }
  );
}

let readyToAssign: number;
let groceries: number;
let chequing: number;

beforeEach(async () => {
  await resetDb();
  readyToAssign = await addCategory({ name: "Ready to Assign", kind: "ready_to_assign" });
  groceries = await addCategory({ groupId: await addGroup(), name: "Groceries" });
  chequing = await addAccount("chequing");
  await addTransaction(chequing, "2026-11-01", [[readyToAssign, 300_000]]);
});

describe("category numbers", () => {
  it("counts only the month's activity and rolls leftovers over", async () => {
    await addAssignment(groceries, "2026-11", 50_000);
    await addAssignment(groceries, "2026-12", 30_000);
    await addTransaction(chequing, "2026-11-20", [[groceries, -40_000]]);
    await addTransaction(chequing, "2026-12-05", [[groceries, -10_000]]);
    await addTransaction(chequing, "2027-01-03", [[groceries, -5_000]]);

    expect(await numbersOf("2026-11", groceries)).toEqual({
      assigned: 50_000,
      activity: -40_000,
      available: 10_000,
    });
    expect(await numbersOf("2026-12", groceries)).toEqual({
      assigned: 30_000,
      activity: -10_000,
      available: 30_000,
    });
  });

  it("adds up split lines in their own categories", async () => {
    const dining = await addCategory({ groupId: await addGroup("Fun"), name: "Dining out" });
    await addTransaction(chequing, "2026-12-05", [
      [groceries, -6_000],
      [dining, -2_500],
    ]);

    expect((await numbersOf("2026-12", groceries))?.activity).toBe(-6_000);
    expect((await numbersOf("2026-12", dining))?.activity).toBe(-2_500);
  });

  it("carries overspending forward until it is covered", async () => {
    await addAssignment(groceries, "2026-11", 10_000);
    await addTransaction(chequing, "2026-11-20", [[groceries, -15_000]]);

    expect((await getMonth("2026-11")).overspent).toEqual({ count: 1, total: -5_000 });
    expect((await numbersOf("2026-12", groceries))?.available).toBe(-5_000);
    expect((await getMonth("2026-12")).overspent).toEqual({ count: 1, total: -5_000 });

    await addAssignment(groceries, "2027-01", 5_000);
    expect((await numbersOf("2027-01", groceries))?.available).toBe(0);
    expect((await getMonth("2027-01")).overspent).toEqual({ count: 0, total: 0 });
  });
});

describe("ready to assign", () => {
  it("is income up to the month's end minus every assignment, future months included", async () => {
    await addTransaction(chequing, "2026-12-15", [[readyToAssign, 50_000]]);
    await addTransaction(chequing, "2027-01-15", [[readyToAssign, 70_000]]);
    await addAssignment(groceries, "2026-11", 30_000);
    await addAssignment(groceries, "2026-12", 20_000);
    await addAssignment(groceries, "2027-02", 10_000);

    expect((await getMonth("2026-11")).readyToAssign).toBe(300_000 - 60_000);
    expect((await getMonth("2026-12")).readyToAssign).toBe(350_000 - 60_000);
  });

  it("is not changed by spending", async () => {
    await addAssignment(groceries, "2026-12", 20_000);
    await addTransaction(chequing, "2026-12-05", [[groceries, -45_000]]);

    expect((await getMonth("2026-12")).readyToAssign).toBe(280_000);
  });

  it("goes negative when more is assigned than there is", async () => {
    await addAssignment(groceries, "2026-12", 310_000);

    expect((await getMonth("2026-12")).readyToAssign).toBe(-10_000);
  });
});

describe("credit card payment category", () => {
  it("collects card spending and gives it back when the card is paid", async () => {
    const card = await addAccount("credit_card", "Amex");
    const tfsa = await addAccount("tfsa");
    const payment = await addCategory({
      groupId: await addGroup("Credit cards"),
      name: "Amex",
      kind: "credit_card_payment",
      cardAccountId: card,
    });
    await addAssignment(groceries, "2026-12", 20_000);
    await addTransaction(card, "2026-12-05", [[groceries, -6_000]]);
    await addTransaction(card, "2026-12-06", [[groceries, 1_000]]); // a refund
    await addTransaction(card, "2026-12-07", [[readyToAssign, 500]]); // cashback is income
    await addTransaction(chequing, "2026-12-08", [[groceries, -3_000]]); // not on the card
    await addTransfer(chequing, card, "2026-12-20", 4_000);
    await addTransfer(tfsa, card, "2026-12-21", 700); // tracking money never entered the budget

    expect(await numbersOf("2026-12", payment)).toEqual({
      assigned: 0,
      activity: 5_000 - 4_000,
      available: 1_000,
    });
    expect(await numbersOf("2027-01", payment)).toEqual({
      assigned: 0,
      activity: 0,
      available: 1_000,
    });
    expect((await numbersOf("2026-12", groceries))?.available).toBe(20_000 - 8_000);
  });
});

describe("month", () => {
  it("says whether the budget has accounts yet", async () => {
    expect((await getMonth("2026-12")).hasAccounts).toBe(true);
    await resetDb();
    expect((await getMonth("2026-12")).hasAccounts).toBe(false);
  });

  it("works out what a target still needs this month", async () => {
    const car = await addCategory({
      groupId: await addGroup("True expenses"),
      name: "Car maintenance",
      targetType: "by_date",
      targetAmount: 90_000,
      targetDate: "2027-04-15",
    });
    await addAssignment(car, "2026-11", 33_700);
    await addAssignment(car, "2026-12", 7_500);

    const { groups } = await getMonth("2026-12");
    const target = groups.flatMap((group) => group.categories).find(({ id }) => id === car)?.target;
    // 900 − 337 already there = 563 over Dec…Apr (5 months) = 112.60, of which 75 is assigned.
    expect(target).toEqual({ type: "by_date", amount: 90_000, date: "2027-04-15", needed: 3_760 });
  });

  it("rejects a month that isn't YYYY-MM", async () => {
    const res = await api.budget.months[":month"].$get({ param: { month: "2026-13" } });
    expect(res.status).toBe(400);
  });
});
