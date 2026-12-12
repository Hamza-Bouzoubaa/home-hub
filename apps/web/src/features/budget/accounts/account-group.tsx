import { Card } from "../../../components/card";
import { Money } from "../../../components/money";
import type { Account } from "../shared/use-accounts";
import { AccountRow } from "./account-row";

type AccountGroupProps = { title: string; accounts: Account[]; showTotal?: boolean };

export function AccountGroup({ title, accounts, showTotal = true }: AccountGroupProps) {
  if (!accounts.length) return null;
  const total = accounts.reduce((sum, account) => sum + account.balance, 0);

  return (
    <Card>
      <h2 className="flex items-center justify-between px-4 pt-4 pb-2 text-sm font-semibold">
        {title}
        {showTotal && <Money cents={total} className="font-normal text-stone-500" />}
      </h2>
      <ul className="divide-y divide-stone-100 pb-1 dark:divide-stone-800">
        {accounts.map((account) => (
          <li key={account.id}>
            <AccountRow account={account} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
