import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { resetDb } from "../test/reset-db";
import { addAccount, addCategory, addGroup } from "./plan-test-data";

const { api } = testClient(app);

let everyday: number;
let groceries: number;

function patch(
  id: number,
  json: Parameters<(typeof api.budget.categories)[":id"]["$patch"]>[0]["json"],
) {
  return api.budget.categories[":id"].$patch({ param: { id: String(id) }, json });
}

beforeEach(async () => {
  await resetDb();
  everyday = await addGroup();
  groceries = await addCategory({ groupId: everyday, name: "Groceries", sortOrder: 0 });
});

describe("categories", () => {
  it("adds a category at the end of its group", async () => {
    const created = await parseResponse(
      api.budget.categories.$post({ json: { groupId: everyday, name: " Pets ", emoji: "🐶" } }),
    );

    expect(created).toMatchObject({ name: "Pets", emoji: "🐶", sortOrder: 1, kind: "regular" });
    const missing = await api.budget.categories.$post({
      json: { groupId: 9_999, name: "Pets", emoji: null },
    });
    expect(missing.status).toBe(404);
  });

  it("saves, replaces and clears a target", async () => {
    await patch(groceries, { target: { type: "monthly", amount: 80_000 } });
    const yearly = await parseResponse(
      patch(groceries, { target: { type: "yearly", amount: 600_000, date: "2027-07-01" } }),
    );
    expect(yearly).toMatchObject({
      targetType: "yearly",
      targetAmount: 600_000,
      targetDate: "2027-07-01",
    });

    const cleared = await parseResponse(patch(groceries, { target: null }));
    expect(cleared).toMatchObject({ targetType: null, targetAmount: null, targetDate: null });
  });

  it("refuses incomplete targets and targets on special categories", async () => {
    // @ts-expect-error: a yearly target needs its due date.
    const noDate = await patch(groceries, { target: { type: "yearly", amount: 600_000 } });
    expect(noDate.status).toBe(400);
    const negative = await patch(groceries, { target: { type: "monthly", amount: -5 } });
    expect(negative.status).toBe(400);

    const card = await addCategory({
      groupId: everyday,
      name: "Amex",
      kind: "credit_card_payment",
      cardAccountId: await addAccount("credit_card"),
    });
    const onCard = await patch(card, { target: { type: "monthly", amount: 100 } });
    expect(onCard.status).toBe(422);
    expect(await onCard.json()).toEqual({ error: "Only regular categories can have a target" });
  });

  it("renames and hides, leaving the target alone", async () => {
    await patch(groceries, { target: { type: "monthly", amount: 80_000 } });

    const updated = await parseResponse(
      patch(groceries, { name: "Food", emoji: "🥕", hidden: true }),
    );

    expect(updated).toMatchObject({
      name: "Food",
      emoji: "🥕",
      hidden: true,
      targetAmount: 80_000,
    });
  });
});

describe("category groups", () => {
  it("adds a group at the end and renames it", async () => {
    const group = await parseResponse(
      api.budget["category-groups"].$post({ json: { name: "Pets" } }),
    );
    expect(group.sortOrder).toBe(1);

    const renamed = await parseResponse(
      api.budget["category-groups"][":id"].$patch({
        param: { id: String(group.id) },
        json: { name: "Animals" },
      }),
    );
    expect(renamed.name).toBe("Animals");
  });
});
