import { Money } from "../../../components/money";
import { MoneyPill } from "../../../components/money-pill";
import { AssignedInput } from "./assigned-input";
import { availableTone } from "./available-tone";
import { CategoryIcon } from "./category-icon";
import { planGrid } from "./plan-grid";
import type { PlanSheet } from "./plan-sheets";
import { TargetProgress } from "./target-progress";
import { useAssign } from "./use-assign";
import type { PlanCategory } from "./use-plan-month";

type CategoryRowProps = {
  category: PlanCategory;
  month: string;
  onOpen: (sheet: PlanSheet) => void;
};

/** Desktop row: name, Assigned (editable), Activity, Available. */
export function CategoryRow({ category, month, onOpen }: CategoryRowProps) {
  const assign = useAssign(month);
  const overspent = category.available < 0;
  // Show the amount being saved instead of the old one until fresh numbers arrive.
  const assigned = assign.isPending ? assign.variables.amount : category.assigned;

  return (
    <li className={`hidden px-4 py-2.5 ${planGrid} ${category.hidden ? "opacity-60" : ""}`}>
      <div className="flex min-w-0 items-center gap-3">
        <CategoryIcon emoji={category.emoji} name={category.name} />
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpen({ kind: "edit-category", category })}
            className="block max-w-full truncate text-left font-medium hover:underline"
          >
            {category.name}
          </button>
          {overspent ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">Overspent · click to cover</p>
          ) : (
            <TargetProgress category={category} />
          )}
        </div>
      </div>
      <AssignedInput
        cents={assigned}
        label={`Assigned to ${category.name}`}
        onSave={(amount) => assign.mutate({ categoryId: category.id, amount })}
      />
      <Money cents={category.activity} tone="plain" className="text-right text-stone-500" />
      <button
        type="button"
        aria-label={overspent ? `Cover ${category.name}` : `Move money from ${category.name}`}
        onClick={() =>
          onOpen(overspent ? { kind: "cover", category } : { kind: "move", from: category.id })
        }
        className="justify-self-end"
      >
        <MoneyPill cents={category.available} tone={availableTone(category)} />
      </button>
    </li>
  );
}
