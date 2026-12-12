import { Link } from "@tanstack/react-router";
import { Money } from "../../../components/money";
import { AccountOwners } from "../shared/account-owners";
import { accountTypes } from "../shared/account-types";
import { shortDate } from "../shared/short-date";
import type { Account } from "../shared/use-accounts";

export function AccountRow({ account }: { account: Account }) {
  const details = [
    account.institution,
    account.owner?.name ?? "Joint",
    account.closedOn && `Closed ${shortDate(account.closedOn)}`,
  ].filter(Boolean);

  return (
    <Link
      to="/budget/accounts/$accountId"
      params={{ accountId: String(account.id) }}
      className={`flex items-center gap-3 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50 ${account.closedOn ? "opacity-60" : ""}`}
    >
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-xl dark:bg-stone-800"
      >
        {accountTypes[account.type].emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-medium">{account.name}</span>
          <AccountOwners owner={account.owner} />
        </span>
        <span className="block truncate text-sm text-stone-500">{details.join(" · ")}</span>
      </span>
      <Money cents={account.balance} className="font-medium" />
    </Link>
  );
}
