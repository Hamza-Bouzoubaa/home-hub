import { todayIso } from "../../../lib/dates";
import type { RegisterTransaction } from "../accounts/use-register";
import type { Account } from "../shared/use-accounts";
import type { TransactionInput } from "./use-transactions";

export type Mode = "expense" | "income" | "transfer";
export type SplitLine = { key: string; categoryId: number | null; cents: number; memo: string };

/** The transaction form's state. Amounts are positive; the mode gives the sign. */
export type Draft = {
  mode: Mode;
  cents: number;
  /** "From" for a transfer. */
  accountId: number | undefined;
  transferAccountId: number | undefined;
  payee: string | null;
  categoryId: number | null;
  date: string;
  memo: string;
  cleared: boolean;
  /** null = one category for the whole amount. */
  split: SplitLine[] | null;
};

/** A blank form, or the form for editing `transaction`, seen from its account. */
export function draftFrom(transaction: RegisterTransaction | undefined, accountId?: number): Draft {
  if (!transaction) {
    return {
      mode: "expense",
      cents: 0,
      accountId,
      transferAccountId: undefined,
      payee: null,
      categoryId: null,
      date: todayIso(),
      memo: "",
      cleared: false,
      split: null,
    };
  }

  const { amount, transferAccount } = transaction;
  // Transfers are always shown leaving "From"; the category lives on the on-budget side.
  const outgoing = amount < 0;
  const lines = transferAccount && !outgoing ? transaction.transferLines : transaction.lines;
  const isSplit = lines.length > 1;
  return {
    mode: transferAccount ? "transfer" : outgoing ? "expense" : "income",
    cents: Math.abs(amount),
    accountId: transferAccount && !outgoing ? transferAccount.id : transaction.accountId,
    transferAccountId: transferAccount
      ? outgoing
        ? transferAccount.id
        : transaction.accountId
      : undefined,
    payee: transaction.payee,
    categoryId: isSplit ? null : (lines[0]?.categoryId ?? null),
    date: transaction.date,
    memo: transaction.memo ?? "",
    cleared: transaction.status !== "uncleared",
    split: isSplit
      ? lines.map((line) => ({
          key: String(line.id),
          categoryId: line.categoryId,
          cents: Math.abs(line.amount),
          memo: line.memo ?? "",
        }))
      : null,
  };
}

/** Money leaves the budget (on-budget → tracking), so the transfer needs a category. */
export function needsTransferCategory(from: Account | undefined, to: Account | undefined) {
  return Boolean(from?.onBudget && to && !to.onBudget);
}

/** Split amount not yet given to a line; must reach zero to save. */
export function splitRemaining(draft: Draft) {
  return draft.cents - (draft.split ?? []).reduce((sum, line) => sum + line.cents, 0);
}

/** The request body, following the ledger rules for which side gets lines. */
export function toInput(draft: Draft, accounts: Account[]): TransactionInput | undefined {
  const from = accounts.find((account) => account.id === draft.accountId);
  if (!from || draft.cents === 0) return undefined;
  const amount = draft.mode === "income" ? draft.cents : -draft.cents;
  const base = {
    accountId: from.id,
    date: draft.date,
    amount,
    memo: draft.memo,
    status: draft.cleared ? ("cleared" as const) : ("uncleared" as const),
  };

  if (draft.mode === "transfer") {
    const to = accounts.find((account) => account.id === draft.transferAccountId);
    if (!to || to.id === from.id) return undefined;
    if (!needsTransferCategory(from, to)) return { ...base, transferAccountId: to.id };
    if (!draft.categoryId) return undefined;
    return { ...base, transferAccountId: to.id, lines: [{ categoryId: draft.categoryId, amount }] };
  }

  if (!from.onBudget) return { ...base, payee: draft.payee };
  if (!draft.split) {
    return { ...base, payee: draft.payee, lines: [{ categoryId: draft.categoryId, amount }] };
  }
  if (splitRemaining(draft) !== 0 || draft.split.some((line) => line.cents === 0)) {
    return undefined;
  }
  const sign = Math.sign(amount);
  return {
    ...base,
    payee: draft.payee,
    lines: draft.split.map((line) => ({
      categoryId: line.categoryId,
      amount: sign * line.cents,
      memo: line.memo,
    })),
  };
}

export function newSplitLine(categoryId: number | null = null): SplitLine {
  return { key: crypto.randomUUID(), categoryId, cents: 0, memo: "" };
}
