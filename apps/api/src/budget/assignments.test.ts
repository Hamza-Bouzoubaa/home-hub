import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { db } from "../db/client";
import { assignments } from "../db/schema/budget";
import { resetDb } from "../test/reset-db";
import { addAccount, addAssignment, addCategory, addGroup, addTransaction } from "./plan-test-data";

const { api } = testClient(app);
const month = "2026-12";

async function plan() {
  const { readyToAssign, groups } = await parseResponse(
    api.budget.months[":month"].$get({ param: { month } }),
  );
  const assigned = Object.fromEntries(
    groups
      .flatMap((group) => group.categories)
      .map((category) => [category.name, category.assigned]),
  );
  return { readyToAssign, ...assigned };
}

function assign(categoryId: number, amount: number) {
  return api.budget.assignments[":month"][":categoryId"].$put({
    param: { month, categoryId: String(categoryId) },
    json: { amount },
  });
}

let readyToAssign: number;
let groceries: number;
let dining: number;

beforeEach(async () => {
  await resetDb();
  readyToAssign = await addCategory({ name: "Ready to Assign", kind: "ready_to_assign" });
  const everyday = await addGroup();
  groceries = await addCategory({ groupId: everyday, name: "Groceries" });
  dining = await addCategory({ groupId: everyday, name: "Dining" });
  await addTransaction(await addAccount("chequing"), "2026-12-01", [[readyToAssign, 100_000]]);
});

describe("assigning", () => {
  it("sets the month's amount, replaces it, and 0 removes it", async () => {
    await assign(groceries, 30_000);
    expect(await plan()).toEqual({ readyToAssign: 70_000, Groceries: 30_000, Dining: 0 });

    await assign(groceries, 45_000);
    expect(await plan()).toEqual({ readyToAssign: 55_000, Groceries: 45_000, Dining: 0 });

    await assign(groceries, 0);
    expect(await plan()).toEqual({ readyToAssign: 100_000, Groceries: 0, Dining: 0 });
    expect(await db.$count(assignments)).toBe(0);
  });

  it("refuses Ready to Assign itself, unknown categories and bad amounts", async () => {
    expect((await assign(readyToAssign, 100)).status).toBe(422);
    expect((await assign(9_999, 100)).status).toBe(404);
    expect((await assign(groceries, 10.5)).status).toBe(400);
  });
});

describe("moving money", () => {
  function move(json: Parameters<typeof api.budget.assignments.move.$post>[0]["json"]) {
    return api.budget.assignments.move.$post({ json });
  }

  it("moves between two categories without touching Ready to Assign", async () => {
    await addAssignment(groceries, month, 30_000);

    await move({ month, from: groceries, to: dining, amount: 10_000 });

    expect(await plan()).toEqual({ readyToAssign: 70_000, Groceries: 20_000, Dining: 10_000 });
  });

  it("takes from Ready to Assign by assigning, and gives back by unassigning", async () => {
    await move({ month, from: "ready_to_assign", to: dining, amount: 4_000 });
    expect(await plan()).toEqual({ readyToAssign: 96_000, Groceries: 0, Dining: 4_000 });

    await move({ month, from: dining, to: "ready_to_assign", amount: 4_000 });
    expect(await plan()).toEqual({ readyToAssign: 100_000, Groceries: 0, Dining: 0 });
    expect(await db.$count(assignments)).toBe(0);
  });

  it("allows moving more than a category has", async () => {
    await move({ month, from: groceries, to: dining, amount: 5_000 });

    expect(await plan()).toEqual({ readyToAssign: 100_000, Groceries: -5_000, Dining: 5_000 });
  });

  it("changes nothing when one side is invalid", async () => {
    expect((await move({ month, from: groceries, to: 9_999, amount: 5_000 })).status).toBe(404);
    expect((await move({ month, from: groceries, to: readyToAssign, amount: 1 })).status).toBe(422);
    expect((await move({ month, from: dining, to: dining, amount: 1 })).status).toBe(400);
    expect((await move({ month, from: groceries, to: dining, amount: 0 })).status).toBe(400);
    expect(await db.$count(assignments)).toBe(0);
  });
});
