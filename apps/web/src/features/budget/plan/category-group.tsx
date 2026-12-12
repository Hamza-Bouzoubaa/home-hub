import { Card } from "../../../components/card";
import { Money } from "../../../components/money";
import { CategoryRow } from "./category-row";
import { CategoryRowCompact } from "./category-row-compact";
import { planGrid } from "./plan-grid";
import type { PlanSheet } from "./plan-sheets";
import type { PlanCategory, PlanGroup } from "./use-plan-month";

type CategoryGroupProps = {
  group: PlanGroup;
  /** The group's categories to show (hidden ones filtered out unless asked for). */
  categories: PlanCategory[];
  month: string;
  collapsed: boolean;
  onToggle: () => void;
  expandedId: number | null;
  onExpand: (categoryId: number | null) => void;
  onOpen: (sheet: PlanSheet) => void;
};

function total(categories: PlanCategory[], key: "assigned" | "activity" | "available") {
  return categories.reduce((sum, category) => sum + category[key], 0);
}

/** A card per group: a header with its totals (collapses), then its categories. */
export function CategoryGroup({
  group,
  categories,
  month,
  collapsed,
  onToggle,
  expandedId,
  onExpand,
  onOpen,
}: CategoryGroupProps) {
  const needsLook = categories.some(
    (category) => category.available < 0 || (category.target?.needed ?? 0) > 0,
  );

  return (
    <Card className="overflow-hidden">
      <div className={`flex items-center gap-2 px-4 py-3 ${planGrid}`}>
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <button
            type="button"
            aria-expanded={!collapsed}
            onClick={onToggle}
            className="flex min-w-0 items-center gap-2 font-semibold"
          >
            <span
              aria-hidden
              className={`w-3 text-lg text-stone-400 transition ${collapsed ? "" : "rotate-90"}`}
            >
              ›
            </span>
            <span className="truncate">{group.name}</span>
          </button>
          {collapsed && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${needsLook ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"}`}
            >
              {needsLook ? "needs a look" : "all good"}
            </span>
          )}
          <button
            type="button"
            aria-label={`Rename ${group.name}`}
            onClick={() => onOpen({ kind: "group", group })}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            ✎
          </button>
        </div>
        <Money cents={total(categories, "assigned")} className="hidden pr-3 text-right md:block" />
        <Money
          cents={total(categories, "activity")}
          tone="plain"
          className="hidden text-right md:block"
        />
        <Money
          cents={total(categories, "available")}
          className="text-right font-medium text-stone-600 md:pr-2.5 dark:text-stone-300"
        />
      </div>
      {!collapsed && (
        <ul className="divide-y divide-stone-100 border-t border-stone-100 dark:divide-stone-800 dark:border-stone-800">
          {categories.map((category) => (
            <CategoryRowCompact
              key={`compact-${category.id}`}
              category={category}
              expanded={expandedId === category.id}
              onToggle={() => onExpand(expandedId === category.id ? null : category.id)}
              onOpen={onOpen}
            />
          ))}
          {categories.map((category) => (
            <CategoryRow key={category.id} category={category} month={month} onOpen={onOpen} />
          ))}
          <li>
            <button
              type="button"
              onClick={() => onOpen({ kind: "add-category", groupId: group.id })}
              className="h-11 w-full px-4 text-left text-sm font-medium text-(--accent-700) hover:bg-stone-50 dark:text-(--accent-200) dark:hover:bg-stone-800/50"
            >
              + Add category
            </button>
          </li>
        </ul>
      )}
    </Card>
  );
}
