import { Money } from "../../../components/money";
import { Sheet } from "../../../components/sheet";
import { errorMessage } from "../../../lib/error-message";
import { formatCents } from "../../../lib/money";
import { CategoryIcon } from "../plan/category-icon";
import type { PlanCategory, PlanMonth } from "../plan/use-plan-month";
import { coverSources } from "./move-options";
import { useMoveMoney } from "./use-move-money";

type CoverSheetProps = {
  plan: PlanMonth;
  month: string;
  category: PlanCategory;
  onClose: () => void;
  /** Cover part of it, or from a category not listed: the Move sheet takes over. */
  onMoveInstead: () => void;
};

/** One tap covers an overspent category from the best-placed money. */
export function CoverSheet({ plan, month, category, onClose, onMoveInstead }: CoverSheetProps) {
  const move = useMoveMoney();
  const amount = -category.available;
  const sources = coverSources(plan, category.id).slice(0, 5);

  return (
    <Sheet open onClose={onClose} title={`Cover ${category.name}`}>
      <div className="flex items-center gap-3 rounded-2xl bg-rose-100 p-3 dark:bg-rose-500/15">
        <CategoryIcon emoji={category.emoji} name={category.name} />
        <p className="text-sm">
          <span className="font-semibold">
            Overspent by <Money cents={category.available} />
          </span>
          <br />
          Pick where the {formatCents(amount)} comes from. One tap covers it.
        </p>
      </div>
      <p className="mt-4 mb-1 text-xs font-medium tracking-wide text-stone-500 uppercase">
        Take it from
      </p>
      {sources.length === 0 && (
        <p className="py-3 text-sm text-stone-500">No category has money to spare this month.</p>
      )}
      <ul className="divide-y divide-stone-100 dark:divide-stone-800">
        {sources.map((source) => (
          <li key={source.end}>
            <button
              type="button"
              disabled={move.isPending}
              onClick={() =>
                move.mutate(
                  { month, from: source.end, to: category.id, amount },
                  { onSuccess: onClose },
                )
              }
              className="flex min-h-14 w-full items-center gap-3 py-2 text-left disabled:opacity-50"
            >
              <CategoryIcon emoji={source.emoji} name={source.name} />
              <span className="min-w-0 flex-1 truncate font-medium">{source.name}</span>
              <span className="text-sm text-stone-500 tabular-nums">
                {formatCents(source.available)} →{" "}
                <Money cents={source.available - amount} className="font-semibold" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {move.isError && (
        <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{errorMessage(move.error)}</p>
      )}
      <button
        type="button"
        onClick={onMoveInstead}
        className="mt-3 h-11 text-sm font-medium text-(--accent-700) dark:text-(--accent-200)"
      >
        Cover part of it, or from another category ›
      </button>
    </Sheet>
  );
}
