import { accountTypes } from "../shared/account-types";
import type { AccountType } from "../shared/use-accounts";

type AccountTypePickerProps = { value: AccountType; onChange: (type: AccountType) => void };

/** Chips for every account type; the type decides on-budget vs tracking. */
export function AccountTypePicker({ value, onChange }: AccountTypePickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(accountTypes) as AccountType[]).map((type) => (
        <button
          key={type}
          type="button"
          aria-pressed={type === value}
          onClick={() => onChange(type)}
          className="h-9 rounded-full border border-stone-200 px-3 text-sm font-medium text-stone-700 aria-pressed:border-(--accent-500) aria-pressed:bg-(--accent-500)/10 aria-pressed:text-(--accent-700) dark:border-stone-700 dark:text-stone-300 dark:aria-pressed:text-(--accent-200)"
        >
          {accountTypes[type].label}
        </button>
      ))}
    </div>
  );
}
