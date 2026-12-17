import { type FormEvent, useState } from "react";
import { AmountKeypad } from "../../../components/amount-keypad";
import { Button } from "../../../components/button";
import { FieldRow } from "../../../components/field-row";
import { DatePicker } from "../../../components/pickers/date-picker";
import { SegmentedControl } from "../../../components/segmented-control";
import { TextInput } from "../../../components/text-input";
import { errorMessage } from "../../../lib/error-message";
import { formatCents } from "../../../lib/money";
import type { RegisterTransaction } from "../accounts/use-register";
import { useAccounts } from "../shared/use-accounts";
import { useCategories } from "../shared/use-categories";
import { rememberAccount } from "./last-account";
import { PaymentFields } from "./payment-fields";
import { SplitEditor } from "./split-editor";
import {
  type Draft,
  draftFrom,
  type Mode,
  needsTransferCategory,
  newSplitLine,
  splitRemaining,
  toInput,
} from "./transaction-draft";
import { TransferFields } from "./transfer-fields";
import { useDeleteTransaction, useSaveTransaction } from "./use-transactions";

const modes: { value: Mode; label: string }[] = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfer" },
];

type TransactionFormProps = {
  /** Edit this one; otherwise a new transaction. */
  transaction?: RegisterTransaction;
  accountId?: number;
  onDone: () => void;
};

export function TransactionForm({ transaction, accountId, onDone }: TransactionFormProps) {
  const [draft, setDraft] = useState(() => draftFrom(transaction, accountId));
  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const { data: accounts = [] } = useAccounts();
  const readyToAssignId = useCategories().data?.readyToAssign?.id ?? null;
  const save = useSaveTransaction();
  const remove = useDeleteTransaction();

  const input = toInput(draft, accounts);
  const account = accounts.find((a) => a.id === draft.accountId);
  const transferTo = accounts.find((a) => a.id === draft.transferAccountId);
  const needsCategory = draft.mode === "transfer" && needsTransferCategory(account, transferTo);
  const canSplit = draft.mode !== "transfer" && account?.onBudget !== false;
  // Expenses show a minus; a transfer is just an amount moving.
  const shownCents = draft.mode === "expense" && draft.cents > 0 ? -draft.cents : draft.cents;

  function changeMode(mode: Mode) {
    // Income usually goes to Ready to Assign; switching away drops that choice.
    const categoryId =
      mode === "income"
        ? readyToAssignId
        : draft.categoryId === readyToAssignId
          ? null
          : draft.categoryId;
    update({ mode, categoryId, split: mode === "transfer" ? null : draft.split });
  }

  function toggleSplit() {
    if (draft.split) update({ split: null, categoryId: draft.split[0]?.categoryId ?? null });
    else update({ split: [newSplitLine(draft.categoryId), newSplitLine()] });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input) return;
    save.mutate(
      { id: transaction?.id, json: input },
      {
        onSuccess: () => {
          rememberAccount(input.accountId);
          onDone();
        },
      },
    );
  }

  function deleteTransaction() {
    if (!transaction || !confirm("Delete this transaction?")) return;
    remove.mutate(transaction.id, { onSuccess: onDone });
  }

  const error = save.error ?? remove.error;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <SegmentedControl options={modes} value={draft.mode} onChange={changeMode} />
      <p className="text-center text-4xl font-semibold tracking-tight tabular-nums">
        {formatCents(shownCents)}
      </p>

      <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 dark:divide-stone-800 dark:border-stone-800">
        {draft.mode === "transfer" ? (
          <TransferFields draft={draft} needsCategory={needsCategory} onChange={update} />
        ) : (
          <PaymentFields draft={draft} account={account} onChange={update} />
        )}
        <FieldRow label="Date">
          <DatePicker
            label="Transaction date"
            value={draft.date}
            onChange={(date) => update({ date })}
          />
        </FieldRow>
        <FieldRow label="Memo">
          <TextInput
            value={draft.memo}
            onChange={(event) => update({ memo: event.target.value })}
            placeholder="Optional note"
            className="my-0.5 w-full"
          />
        </FieldRow>
      </div>

      {draft.split && (
        <SplitEditor
          lines={draft.split}
          remaining={splitRemaining(draft)}
          onChange={(split) => update({ split })}
        />
      )}

      <div className="flex items-center gap-2">
        {canSplit && (
          <Button variant="secondary" onClick={toggleSplit}>
            {draft.split ? "One category" : "Split"}
          </Button>
        )}
        <label className="ml-auto flex h-11 items-center gap-2 px-2 text-sm">
          <input
            type="checkbox"
            checked={draft.cleared}
            onChange={(event) => update({ cleared: event.target.checked })}
            className="size-5 accent-(--accent-600)"
          />
          Cleared
        </label>
      </div>

      <AmountKeypad cents={draft.cents} onChange={(cents) => update({ cents })} />

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(error)}</p>}
      <div className="flex gap-2">
        {transaction && (
          <Button variant="ghost" onClick={deleteTransaction} disabled={remove.isPending}>
            Delete
          </Button>
        )}
        <Button type="submit" disabled={!input || save.isPending} className="flex-1">
          {draft.mode === "transfer" ? "Transfer" : "Save"} · {formatCents(shownCents)}
        </Button>
      </div>
    </form>
  );
}
