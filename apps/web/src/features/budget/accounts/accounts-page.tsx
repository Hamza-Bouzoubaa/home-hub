import { useState } from "react";
import { Button } from "../../../components/button";
import { EmptyState } from "../../../components/empty-state";
import { Skeleton } from "../../../components/skeleton";
import { Switch } from "../../../components/switch";
import { errorMessage } from "../../../lib/error-message";
import { useAccounts } from "../shared/use-accounts";
import { AccountGroup } from "./account-group";
import { AccountSheet } from "./account-sheet";
import { NetWorthCard } from "./net-worth-card";

export function AccountsPage() {
  const [showClosed, setShowClosed] = useState(false);
  const [adding, setAdding] = useState(false);
  const { data: accounts, error, refetch } = useAccounts({ includeClosed: showClosed });
  const addSheet = <AccountSheet open={adding} onClose={() => setAdding(false)} />;

  if (error) {
    return (
      <EmptyState
        title="Couldn't load your accounts"
        action={<Button onClick={() => refetch()}>Retry</Button>}
      >
        {errorMessage(error)}
      </EmptyState>
    );
  }
  if (!accounts) return <Skeleton className="h-64 max-w-2xl" />;

  const open = accounts.filter((account) => !account.closedOn);
  if (!open.length && !showClosed) {
    return (
      <>
        <EmptyState
          title="Add your first account"
          action={<Button onClick={() => setAdding(true)}>+ Add first account</Button>}
        >
          Start with your main chequing or savings account and today's balance.
        </EmptyState>
        {addSheet}
      </>
    );
  }

  const onBudget = open.filter((account) => account.onBudget);
  const tracking = open.filter((account) => !account.onBudget);
  const sum = (list: typeof open) => list.reduce((total, account) => total + account.balance, 0);

  return (
    <div className="flex max-w-2xl flex-col gap-4 pb-20 md:pb-0">
      <NetWorthCard budgetCents={sum(onBudget)} trackingCents={sum(tracking)} />
      <AccountGroup title="Budget accounts" accounts={onBudget} />
      <AccountGroup title="Tracking" accounts={tracking} />
      <AccountGroup
        title="Closed"
        accounts={accounts.filter((account) => account.closedOn)}
        showTotal={false}
      />
      <div className="flex items-center justify-between">
        <Switch checked={showClosed} onChange={setShowClosed} label="Show closed" />
        <Button variant="secondary" onClick={() => setAdding(true)}>
          + Add account
        </Button>
      </div>
      {addSheet}
    </div>
  );
}
