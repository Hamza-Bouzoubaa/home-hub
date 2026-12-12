import { Button } from "../../../components/button";
import { Money } from "../../../components/money";
import { MoneyPill } from "../../../components/money-pill";
import { availableTone } from "./available-tone";
import { CategoryIcon } from "./category-icon";
import { describeTarget } from "./describe-target";
import type { PlanSheet } from "./plan-sheets";
import { TargetProgress } from "./target-progress";
import type { PlanCategory } from "./use-plan-month";

type CategoryRowCompactProps = {
  category: PlanCategory;
  expanded: boolean;
  onToggle: () => void;
  onOpen: (sheet: PlanSheet) => void;
};

/** Phone row: one number per category. Tapping it opens the details and actions below. */
export function CategoryRowCompact({
  category,
  expanded,
  onToggle,
  onOpen,
}: CategoryRowCompactProps) {
  const overspent = category.available < 0;

  return (
    <li className={`md:hidden ${category.hidden ? "opacity-60" : ""}`}>
      <div className="relative flex items-center gap-3 px-4 py-3">
        <CategoryIcon emoji={category.emoji} name={category.name} />
        <div className="min-w-0 flex-1">
          {/* The whole row toggles: the button's overlay covers it, under the pill. */}
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onToggle}
            className="block max-w-full truncate text-left font-medium after:absolute after:inset-0"
          >
            {category.name}
          </button>
          {overspent ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">Overspent · tap to cover</p>
          ) : (
            <TargetProgress category={category} />
          )}
        </div>
        <button
          type="button"
          aria-label={overspent ? `Cover ${category.name}` : `Move money from ${category.name}`}
          onClick={() =>
            onOpen(overspent ? { kind: "cover", category } : { kind: "move", from: category.id })
          }
          className="relative"
        >
          <MoneyPill cents={category.available} tone={availableTone(category)} />
        </button>
      </div>
      {expanded && (
        <div className="bg-stone-50 px-4 pb-4 dark:bg-stone-950/40">
          <dl className="grid grid-cols-3 gap-2 pt-3 text-sm">
            <div>
              <dt className="text-xs text-stone-500">Assigned</dt>
              <dd className="font-medium">
                <Money cents={category.assigned} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Activity</dt>
              <dd className="font-medium">
                <Money cents={category.activity} tone="plain" />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Target</dt>
              <dd className="truncate font-medium">
                {category.target ? describeTarget(category.target) : "None"}
              </dd>
            </div>
          </dl>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button onClick={() => onOpen({ kind: "assign", category })}>Assign</Button>
            <Button variant="secondary" onClick={() => onOpen({ kind: "move", from: category.id })}>
              Move
            </Button>
            <Button variant="secondary" onClick={() => onOpen({ kind: "edit-category", category })}>
              Edit
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}
