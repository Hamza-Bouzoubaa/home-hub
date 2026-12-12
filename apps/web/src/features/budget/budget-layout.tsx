import { Outlet, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../../components/button";
import { Fab } from "../../components/fab";
import { IconTile } from "../../components/icon-tile";
import { SubNavLink } from "../../components/sub-nav-link";
import { currentMonth } from "../../lib/dates";
import { budgetTool } from "../../tools";
import { useAccounts } from "./shared/use-accounts";
import { TransactionSheet } from "./transactions/transaction-sheet";

/** Frame of every Budget page: title, the Plan / Accounts tabs and "add a transaction". */
export function BudgetLayout() {
  // Link to the month being viewed, so the Plan tab stays active while browsing months.
  const { month = currentMonth(), accountId } = useParams({ strict: false });
  const { data: accounts = [] } = useAccounts();
  const [adding, setAdding] = useState(false);
  // A transaction needs an account; until one exists the pages show how to add it.
  const canAdd = accounts.length > 0;

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <IconTile emoji={budgetTool.emoji} color={budgetTool.accent} />
        <h1 className="text-2xl font-semibold tracking-tight">{budgetTool.name}</h1>
        <nav className="flex w-full rounded-xl bg-stone-100 p-1 md:ml-4 md:w-auto dark:bg-stone-800">
          <SubNavLink to="/budget/$month" params={{ month }}>
            Plan
          </SubNavLink>
          <SubNavLink to="/budget/accounts">Accounts</SubNavLink>
        </nav>
        {canAdd && (
          <div className="ml-auto hidden md:block">
            <Button onClick={() => setAdding(true)}>+ Transaction</Button>
          </div>
        )}
      </header>
      <Outlet />
      {canAdd && <Fab label="Add transaction" onClick={() => setAdding(true)} />}
      <TransactionSheet
        open={adding}
        onClose={() => setAdding(false)}
        // From a register, the new transaction starts in that account.
        accountId={accountId ? Number(accountId) : undefined}
      />
    </div>
  );
}
