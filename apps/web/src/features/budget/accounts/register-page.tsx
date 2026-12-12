import { Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "../../../components/card";
import { EmptyState } from "../../../components/empty-state";
import { Skeleton } from "../../../components/skeleton";
import { useAccounts } from "../shared/use-accounts";
import { useCategories } from "../shared/use-categories";
import { TransactionSheet } from "../transactions/transaction-sheet";
import { useToggleCleared } from "../transactions/use-transactions";
import { AccountSheet } from "./account-sheet";
import { RegisterHeader } from "./register-header";
import { type CategoryNames, RegisterRow } from "./register-row";
import { UpdateValueSheet } from "./update-value-sheet";
import { type RegisterTransaction, useRegister } from "./use-register";

export function RegisterPage() {
  const accountId = Number(useParams({ from: "/budget/accounts/$accountId" }).accountId);
  const { data: accounts } = useAccounts({ includeClosed: true });
  const { data: transactions } = useRegister(accountId);
  const { data: categoryList } = useCategories();
  const toggleCleared = useToggleCleared();
  const [editing, setEditing] = useState<RegisterTransaction>();
  const [sheet, setSheet] = useState<"account" | "value">();

  const account = accounts?.find((a) => a.id === accountId);
  if (accounts && !account) return <EmptyState title="This account doesn't exist" />;
  if (!account || !transactions) return <Skeleton className="h-64 max-w-3xl" />;

  const categories: CategoryNames = new Map(
    [
      ...(categoryList?.readyToAssign ? [categoryList.readyToAssign] : []),
      ...(categoryList?.groups.flatMap((group) => group.categories) ?? []),
    ].map((category) => [category.id, category]),
  );
  const unclearedCents = transactions
    .filter((t) => t.status === "uncleared")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="flex max-w-3xl flex-col gap-4 pb-20 md:pb-0">
      <Link
        to="/budget/accounts"
        className="text-sm font-medium text-(--accent-700) dark:text-(--accent-200)"
      >
        ‹ Accounts
      </Link>
      <RegisterHeader
        account={account}
        unclearedCents={unclearedCents}
        onEdit={() => setSheet("account")}
        onUpdateValue={() => setSheet("value")}
      />
      {transactions.length ? (
        <Card>
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {transactions.map((transaction) => (
              <RegisterRow
                key={transaction.id}
                transaction={transaction}
                categories={categories}
                onEdit={() => setEditing(transaction)}
                onToggleCleared={() => toggleCleared.mutate(transaction.id)}
              />
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyState title="No transactions yet">Tap + to add one.</EmptyState>
      )}
      <TransactionSheet
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        transaction={editing}
      />
      <AccountSheet
        open={sheet === "account"}
        onClose={() => setSheet(undefined)}
        account={account}
      />
      <UpdateValueSheet
        open={sheet === "value"}
        onClose={() => setSheet(undefined)}
        account={account}
      />
    </div>
  );
}
