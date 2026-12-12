import type { PlanCategory } from "./use-plan-month";

/** The colour of a category's available pill: rose overspent, amber short of its target. */
export function availableTone(category: PlanCategory) {
  if (category.available < 0) return "negative";
  if (category.target && category.target.needed > 0) return "attention";
  return category.available > 0 ? "positive" : "zero";
}
