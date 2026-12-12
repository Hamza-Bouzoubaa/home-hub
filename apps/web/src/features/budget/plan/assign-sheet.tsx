import { AmountKeypad } from "../../../components/amount-keypad";
import { Button } from "../../../components/button";
import { Money } from "../../../components/money";
import { Sheet } from "../../../components/sheet";
import { monthName } from "../../../lib/dates";
import { errorMessage } from "../../../lib/error-message";
import { formatCents } from "../../../lib/money";
import { useAssign } from "./use-assign";
import { useKeypadAmount } from "./use-keypad-amount";
import type { PlanCategory } from "./use-plan-month";

type AssignSheetProps = {
  category: PlanCategory;
  month: string;
  readyToAssign: number;
  onClose: () => void;
};

/** The keypad edits the month's total for one category; the difference comes from Ready to Assign. */
export function AssignSheet({ category, month, readyToAssign, onClose }: AssignSheetProps) {
  // The keypad has no minus key: a negative assignment (money moved out) starts from zero.
  const { cents, keypadCents, setCents } = useKeypadAmount(Math.max(0, category.assigned));
  const assign = useAssign(month);
  const change = cents - category.assigned;
  const needed = category.target?.needed ?? 0;

  return (
    <Sheet open onClose={onClose} title={`${category.emoji ?? ""} ${category.name}`.trim()}>
      <div className="text-center">
        <p className="text-sm text-stone-500">Assigned in {monthName(month, { year: false })}</p>
        <p className="mt-1 text-4xl font-semibold tabular-nums">{formatCents(cents)}</p>
        <p className="mt-1 h-5 text-sm text-stone-500">
          {change > 0 && `+${formatCents(change)} from Ready to Assign`}
          {change < 0 && `${formatCents(-change)} back to Ready to Assign`}
        </p>
      </div>
      {needed > 0 && (
        <button
          type="button"
          onClick={() => setCents(category.assigned + needed)}
          className="mt-3 rounded-full px-3 py-1.5 text-sm font-medium text-(--accent-700) ring-1 ring-(--accent-500) dark:text-(--accent-200)"
        >
          Fill target · {formatCents(category.assigned + needed)}
        </button>
      )}
      <dl className="my-4 grid grid-cols-2 gap-3 rounded-2xl bg-stone-100 p-3 text-sm dark:bg-stone-800">
        <div>
          <dt className="text-xs text-stone-500">{category.name} available</dt>
          <dd className="tabular-nums">
            <Money cents={category.available} /> → <Money cents={category.available + change} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Ready to Assign</dt>
          <dd className="tabular-nums">
            <Money cents={readyToAssign} /> → <Money cents={readyToAssign - change} />
          </dd>
        </div>
      </dl>
      <AmountKeypad cents={keypadCents} onChange={setCents} />
      {assign.isError && (
        <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">
          {errorMessage(assign.error)}
        </p>
      )}
      <Button
        className="mt-4 w-full"
        disabled={assign.isPending}
        onClick={() =>
          assign.mutate({ categoryId: category.id, amount: cents }, { onSuccess: onClose })
        }
      >
        Assign {formatCents(cents)}
      </Button>
    </Sheet>
  );
}
