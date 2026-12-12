import { Link } from "@tanstack/react-router";
import { Skeleton } from "../../components/skeleton";
import { currentMonth } from "../../lib/dates";
import { formatCents } from "../../lib/money";
import { usePlanMonth } from "./plan/use-plan-month";

/** Budget's card on Home: Ready to Assign and what's overspent this month. */
export function BudgetHomeWidget() {
  const month = currentMonth();
  const { data: plan, isPending, isError } = usePlanMonth(month);

  if (isPending) return <Skeleton className="h-16" />;
  if (isError) return <p className="text-sm text-stone-500">Couldn't load the budget.</p>;
  if (!plan.hasAccounts) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm text-stone-500">
          Add your first account to see what's ready to assign.
        </p>
        {/* relative: sits above the card-wide link to Budget. */}
        <Link
          to="/budget/accounts"
          className="relative text-sm font-medium text-emerald-700 dark:text-emerald-300"
        >
          + Add an account
        </Link>
      </div>
    );
  }

  const { count, total } = plan.overspent;
  return (
    <div className="flex flex-col gap-2">
      <div>
        <p className="text-xs text-stone-500">Ready to Assign</p>
        <p
          className={`text-3xl font-bold tracking-tight tabular-nums ${plan.readyToAssign < 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-300"}`}
        >
          {formatCents(plan.readyToAssign)}
        </p>
      </div>
      <p className="flex items-center gap-2 border-t border-stone-100 pt-2 text-sm text-stone-600 dark:border-stone-800 dark:text-stone-300">
        <span
          className={`size-2 rounded-full ${count > 0 ? "bg-rose-500" : "bg-emerald-500"}`}
          aria-hidden
        />
        {count === 0 && "Nothing overspent"}
        {count > 0 && (
          <>
            {count} {count === 1 ? "category" : "categories"} overspent
            <span className="ml-auto font-medium text-rose-600 tabular-nums dark:text-rose-400">
              {formatCents(total)}
            </span>
          </>
        )}
      </p>
    </div>
  );
}
