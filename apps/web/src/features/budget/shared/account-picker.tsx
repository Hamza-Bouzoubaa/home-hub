import { Combobox } from "../../../components/combobox";
import { accountTypes } from "./account-types";
import { type Account, useAccounts } from "./use-accounts";

type AccountPickerProps = {
  value: number | undefined;
  onChange: (account: Account) => void;
  placeholder?: string;
};

/** Open accounts, on-budget first, the way the Accounts page lists them. */
export function AccountPicker({
  value,
  onChange,
  placeholder = "Pick an account",
}: AccountPickerProps) {
  const { data: accounts = [] } = useAccounts();

  return (
    <Combobox
      items={accounts.toSorted((a, b) => Number(b.onBudget) - Number(a.onBudget))}
      value={accounts.find((account) => account.id === value)}
      onChange={onChange}
      itemKey={(account) => account.id}
      itemText={(account) => account.name}
      itemGroup={(account) => (account.onBudget ? "Budget accounts" : "Tracking")}
      renderItem={(account) => (
        <span className="flex min-w-0 items-center gap-2">
          <span aria-hidden>{accountTypes[account.type].emoji}</span>
          <span className="truncate">{account.name}</span>
          {!account.onBudget && (
            <span className="rounded-full bg-stone-100 px-2 text-xs text-stone-500 dark:bg-stone-800">
              tracking
            </span>
          )}
        </span>
      )}
      placeholder={placeholder}
    />
  );
}
