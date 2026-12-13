import { type FormEvent, useState } from "react";
import { AmountKeypad } from "../../../components/amount-keypad";
import { Button } from "../../../components/button";
import { FieldRow } from "../../../components/field-row";
import { PersonPicker } from "../../../components/person-picker";
import { TextInput } from "../../../components/text-input";
import { todayIso } from "../../../lib/dates";
import { errorMessage } from "../../../lib/error-message";
import { formatCents } from "../../../lib/money";
import { isDebtType, isOnBudgetType } from "../shared/account-types";
import {
  type Account,
  type AccountType,
  useCreateAccount,
  useUpdateAccount,
} from "../shared/use-accounts";
import { AccountTypePicker } from "./account-type-picker";

const sectionLabel = "mb-2 text-xs font-medium tracking-wide text-stone-500 uppercase";

type AccountFormProps = { account?: Account; onDone: () => void };

/** Add an account with today's balance, or rename, re-own, close or reopen one. */
export function AccountForm({ account, onDone }: AccountFormProps) {
  const [name, setName] = useState(account?.name ?? "");
  const [institution, setInstitution] = useState(account?.institution ?? "");
  const [type, setType] = useState<AccountType>(account?.type ?? "chequing");
  const [ownerId, setOwnerId] = useState(account ? account.ownerId : null);
  const [cents, setCents] = useState(0);
  const create = useCreateAccount();
  const update = useUpdateAccount();
  const error = create.error ?? update.error;

  function submit(event: FormEvent) {
    event.preventDefault();
    const fields = { name, institution: institution || null, ownerId };
    if (account) {
      update.mutate({ id: account.id, ...fields }, { onSuccess: onDone });
      return;
    }
    const openingBalance = isDebtType(type) ? -cents : cents;
    create.mutate(
      { ...fields, type, openingBalance, openingDate: todayIso() },
      { onSuccess: onDone },
    );
  }

  function setClosed(closed: boolean) {
    if (!account) return;
    update.mutate({ id: account.id, closedOn: closed ? todayIso() : null }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 dark:divide-stone-800 dark:border-stone-800">
        <FieldRow label="Name">
          <TextInput
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Chequing"
            className="my-0.5 w-full"
          />
        </FieldRow>
        <FieldRow label="Bank">
          <TextInput
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            placeholder="Optional"
            className="my-0.5 w-full"
          />
        </FieldRow>
      </div>

      {!account && (
        <section>
          <h3 className={sectionLabel}>Type</h3>
          <AccountTypePicker value={type} onChange={setType} />
        </section>
      )}

      <section>
        <h3 className={sectionLabel}>Whose is it?</h3>
        <PersonPicker value={ownerId} onChange={setOwnerId} everyoneLabel="Joint" />
      </section>

      {!account && (
        <section>
          <h3 className={sectionLabel}>{isDebtType(type) ? "Owed today" : "Balance today"}</h3>
          <p className="mb-2 text-center text-4xl font-semibold tracking-tight tabular-nums">
            {formatCents(isDebtType(type) && cents > 0 ? -cents : cents)}
          </p>
          <p className="mb-3 rounded-xl bg-stone-100 px-3 py-2 text-sm text-stone-600 dark:bg-stone-800 dark:text-stone-300">
            {isOnBudgetType(type)
              ? "On budget: this becomes money to assign."
              : "Tracking: counts toward net worth, not the budget."}
          </p>
          <AmountKeypad cents={cents} onChange={setCents} />
        </section>
      )}

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(error)}</p>}
      <div className="flex gap-2">
        {account && (
          <Button variant="ghost" onClick={() => setClosed(!account.closedOn)}>
            {account.closedOn ? "Reopen account" : "Close account"}
          </Button>
        )}
        <Button type="submit" disabled={create.isPending || update.isPending} className="flex-1">
          {account ? "Save" : "Add account"}
        </Button>
      </div>
    </form>
  );
}
