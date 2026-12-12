import { Button } from "../../../components/button";
import { Money } from "../../../components/money";
import { AccountOwners } from "../shared/account-owners";
import { accountTypes } from "../shared/account-types";
import type { Account } from "../shared/use-accounts";

type RegisterHeaderProps = {
  account: Account;
  /** Sum of uncleared transactions: what the bank hasn't shown yet. */
  unclearedCents: number;
  onEdit: () => void;
  onUpdateValue: () => void;
};

export function RegisterHeader({
  account,
  unclearedCents,
  onEdit,
  onUpdateValue,
}: RegisterHeaderProps) {
  return (
    <header className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span aria-hidden className="text-2xl">
          {accountTypes[account.type].emoji}
        </span>
        <h2 className="truncate text-xl font-semibold">{account.name}</h2>
        <AccountOwners owner={account.owner} />
        {!account.onBudget && (
          <span className="rounded-full bg-stone-100 px-2 text-xs text-stone-500 dark:bg-stone-800">
            tracking
          </span>
        )}
      </div>
      <div>
        <Money cents={account.balance} className="text-3xl font-semibold tracking-tight" />
        {account.onBudget && (
          <p className="mt-1 text-sm text-stone-500">
            Cleared <Money cents={account.balance - unclearedCents} className="font-medium" /> ·
            Uncleared <Money cents={unclearedCents} className="font-medium" />
          </p>
        )}
      </div>
      <div className="flex gap-2">
        {!account.onBudget && <Button onClick={onUpdateValue}>Update value</Button>}
        <Button variant="secondary" onClick={onEdit}>
          Edit account
        </Button>
      </div>
    </header>
  );
}
