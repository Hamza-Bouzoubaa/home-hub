import { type FormEvent, useState } from "react";
import { AmountKeypad } from "../../../components/amount-keypad";
import { Button } from "../../../components/button";
import { Money } from "../../../components/money";
import { todayIso } from "../../../lib/dates";
import { errorMessage } from "../../../lib/error-message";
import { isDebtType } from "../shared/account-types";
import { type Account, useUpdateValue } from "../shared/use-accounts";

type UpdateValueFormProps = { account: Account; onDone: () => void };

/** A tracking account's value today; the difference is saved as an adjustment. */
export function UpdateValueForm({ account, onDone }: UpdateValueFormProps) {
  // A loan's value is what's owed: typed positive, stored negative.
  const sign = isDebtType(account.type) ? -1 : 1;
  const [cents, setCents] = useState(Math.abs(account.balance));
  const updateValue = useUpdateValue();
  const value = sign * cents;

  function submit(event: FormEvent) {
    event.preventDefault();
    updateValue.mutate({ id: account.id, value, date: todayIso() }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="text-center text-sm text-stone-500">What is {account.name} worth today?</p>
      <Money cents={value} className="text-center text-4xl font-semibold tracking-tight" />
      <dl className="grid grid-cols-2 gap-2 rounded-2xl bg-stone-100 p-3 text-sm dark:bg-stone-800">
        <div>
          <dt className="text-xs tracking-wide text-stone-500 uppercase">Last value</dt>
          <dd>
            <Money cents={account.balance} className="font-semibold" />
          </dd>
        </div>
        <div>
          <dt className="text-xs tracking-wide text-stone-500 uppercase">Difference</dt>
          <dd>
            <Money cents={value - account.balance} className="font-semibold" />
          </dd>
        </div>
      </dl>
      <AmountKeypad cents={cents} onChange={setCents} />
      {updateValue.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {errorMessage(updateValue.error)}
        </p>
      )}
      <Button type="submit" disabled={updateValue.isPending}>
        Save new value
      </Button>
    </form>
  );
}
