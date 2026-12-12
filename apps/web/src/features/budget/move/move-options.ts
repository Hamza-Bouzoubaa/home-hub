import type { PlanMonth } from "../plan/use-plan-month";

/** One side of a move: a category id, or the money with no job yet. */
export type MoveEnd = number | "ready_to_assign";

export type MoveOption = { end: MoveEnd; name: string; emoji: string | null; available: number };

/** Every place money can move between: Ready to Assign, then the visible categories in order. */
export function moveOptions(plan: PlanMonth): MoveOption[] {
  const categories = plan.groups
    .flatMap((group) => group.categories)
    .filter((category) => !category.hidden)
    .map((category) => ({ ...category, end: category.id }));
  return [
    { end: "ready_to_assign", name: "Ready to Assign", emoji: "💵", available: plan.readyToAssign },
    ...categories,
  ];
}

/**
 * Where to cover an overspent category from: Ready to Assign first, then the categories with the
 * most money. Card payments stay out: that money is already owed to the card.
 */
export function coverSources(plan: PlanMonth, categoryId: number) {
  const regular = new Set(
    plan.groups
      .flatMap((group) => group.categories)
      .filter((category) => category.kind === "regular" && category.id !== categoryId)
      .map((category) => category.id),
  );
  const [ready, ...categories] = moveOptions(plan);
  const withMoney = categories
    .filter((option) => regular.has(Number(option.end)) && option.available > 0)
    .sort((a, b) => b.available - a.available);
  return ready && ready.available > 0 ? [ready, ...withMoney] : withMoney;
}
