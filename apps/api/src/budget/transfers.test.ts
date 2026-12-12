import { parseResponse } from "hono/client";
import { beforeEach, describe, expect, it } from "vitest";
import { resetDb } from "../test/reset-db";
import {
  api,
  balanceOf,
  createAccount,
  patchTransaction,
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

describe("transfers", () => {
  it("leaving the budget need a category, on the on-budget side only", async () => {
    const chequing = await createAccount("Chequing", "chequing", 100_000);
    const tfsa = await createAccount("TFSA", "tfsa");

    const uncategorized = await postTransaction({
      accountId: chequing.id,
      transferAccountId: tfsa.id,
      amount: -50_000,
    });
    expect(uncategorized.status).toBe(422);

    await postTransaction({
      accountId: chequing.id,
      transferAccountId: tfsa.id,
      amount: -50_000,
      memo: "December contribution",
      lines: [{ categoryId: ids.retirement, amount: -50_000 }],
    });

    const [out] = await register(chequing.id);
    const [into] = await register(tfsa.id);
    expect(out).toMatchObject({
      amount: -50_000,
      transferId: into?.id,
      transferAccount: { id: tfsa.id, name: "TFSA" },
      lines: [{ categoryId: ids.retirement, amount: -50_000 }],
    });
    expect(into).toMatchObject({
      amount: 50_000,
      date: out?.date,
      memo: "December contribution",
      transferId: out?.id,
      transferAccount: { id: chequing.id, name: "Chequing" },
      lines: [],
      transferLines: [{ categoryId: ids.retirement }],
    });
    expect(await balanceOf(chequing.id)).toBe(50_000);
    expect(await balanceOf(tfsa.id)).toBe(50_000);
  });

  it("coming into the budget go to Ready to Assign", async () => {
    const chequing = await createAccount("Chequing", "chequing");
    const tfsa = await createAccount("TFSA", "tfsa", 100_000);

    const withCategory = await postTransaction({
      accountId: tfsa.id,
      transferAccountId: chequing.id,
      amount: -20_000,
      lines: [{ categoryId: ids.groceries, amount: 20_000 }],
    });
    expect(withCategory.status).toBe(422);

    await postTransaction({ accountId: tfsa.id, transferAccountId: chequing.id, amount: -20_000 });

    const [into] = await register(chequing.id);
    const [out] = await register(tfsa.id);
    expect(into?.lines).toMatchObject([{ categoryId: ids.readyToAssign, amount: 20_000 }]);
    expect(out?.lines).toEqual([]);
  });

  it("between two on-budget accounts don't touch categories", async () => {
    const chequing = await createAccount("Chequing", "chequing", 300_000);
    const card = await createAccount("Amex", "credit_card", -184_022);

    const withLines = await postTransaction({
      accountId: chequing.id,
      transferAccountId: card.id,
      amount: -184_022,
      lines: [{ categoryId: ids.groceries, amount: -184_022 }],
    });
    const payment = await postTransaction({
      accountId: chequing.id,
      transferAccountId: card.id,
      amount: -184_022,
    });

    expect([withLines.status, payment.status]).toEqual([422, 201]);
    const [out] = await register(chequing.id);
    const [into] = await register(card.id);
    expect([out?.lines, into?.lines]).toEqual([[], []]);
    expect(await balanceOf(card.id)).toBe(0);
  });

  it("between two tracking accounts don't touch categories either", async () => {
    const tfsa = await createAccount("TFSA", "tfsa", 100_000);
    const rrsp = await createAccount("RRSP", "rrsp");

    const res = await postTransaction({
      accountId: tfsa.id,
      transferAccountId: rrsp.id,
      amount: -40_000,
    });

    expect(res.status).toBe(201);
    expect(await balanceOf(rrsp.id)).toBe(40_000);
  });

  it("can't go to the same account", async () => {
    const chequing = await createAccount("Chequing", "chequing");

    const res = await postTransaction({
      accountId: chequing.id,
      transferAccountId: chequing.id,
      amount: -1,
    });

    expect(res.status).toBe(422);
  });

  it("are edited and deleted as a pair, from either side", async () => {
    const chequing = await createAccount("Chequing", "chequing", 300_000);
    const card = await createAccount("Amex", "credit_card", -100_000);
    await postTransaction({ accountId: chequing.id, transferAccountId: card.id, amount: -50_000 });
    const [cardSide] = await register(card.id);
    if (!cardSide) throw new Error("Transfer missing");
    await api.budget.transactions[":id"]["toggle-cleared"].$post({
      param: { id: String(cardSide.id) },
    });

    // Edited from the card's register, still described from chequing's side.
    await patchTransaction(cardSide.id, {
      accountId: chequing.id,
      transferAccountId: card.id,
      amount: -60_000,
      date: "2026-12-09",
    });

    const [out] = await register(chequing.id);
    const [into] = await register(card.id);
    expect(out).toMatchObject({ amount: -60_000, date: "2026-12-09", status: "uncleared" });
    expect(into).toMatchObject({ id: cardSide.id, amount: 60_000, status: "cleared" });
    expect(into?.date).toBe("2026-12-09");

    await api.budget.transactions[":id"].$delete({ param: { id: String(cardSide.id) } });

    expect(await register(chequing.id)).toHaveLength(1);
    expect(await register(card.id)).toHaveLength(1);
    expect(await balanceOf(chequing.id)).toBe(300_000);
  });

  it("can become an ordinary expense, which removes the other side", async () => {
    const chequing = await createAccount("Chequing", "chequing", 300_000);
    const card = await createAccount("Amex", "credit_card");
    const transfer = await parseResponse(
      postTransaction({ accountId: chequing.id, transferAccountId: card.id, amount: -5_000 }),
    );

    await patchTransaction(transfer.id, {
      accountId: chequing.id,
      amount: -5_000,
      lines: [{ categoryId: ids.dining, amount: -5_000 }],
    });

    expect(await register(card.id)).toEqual([]);
    expect((await register(chequing.id))[0]).toMatchObject({ transferId: null, transferLines: [] });
  });
});
