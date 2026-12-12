export type Line = { categoryId: number | null; amount: number; memo?: string | null };
type Side = { onBudget: boolean; amount: number };
type Planned = { main: Line[]; other: Line[] };

/**
 * Which lines each side of a transaction gets (docs/design/ledger.html), or a readable
 * reason why the request breaks the rules. `other` is the transfer's second account, if any.
 * For a transfer, `lines` describe the on-budget side, whichever side that is.
 */
export function planLines(
  main: Side,
  other: Side | null,
  lines: Line[] | undefined,
  readyToAssignId: number,
): Planned | string {
  if (!other) {
    if (!main.onBudget) {
      return lines?.length ? "Tracking accounts don't use categories" : { main: [], other: [] };
    }
    return checkLines(lines, main.amount) ?? { main: lines ?? [], other: [] };
  }

  // Money that stays inside (or outside) the budget doesn't touch any category.
  if (main.onBudget === other.onBudget) {
    return lines?.length ? "This transfer doesn't use categories" : { main: [], other: [] };
  }

  const budgetSide = main.onBudget ? main : other;
  let budgetLines: Line[];
  if (budgetSide.amount > 0) {
    // Money coming into the budget is new money to assign.
    if (lines?.length) return "Money coming into the budget goes to Ready to Assign";
    budgetLines = [{ categoryId: readyToAssignId, amount: budgetSide.amount }];
  } else {
    // Money leaving the budget is spending from a category, usually a savings goal.
    const problem = checkLines(lines, budgetSide.amount);
    if (problem) return problem;
    budgetLines = lines ?? [];
  }
  return main.onBudget ? { main: budgetLines, other: [] } : { main: [], other: budgetLines };
}

function checkLines(lines: Line[] | undefined, amount: number) {
  if (!lines?.length) return "Pick a category";
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  if (total !== amount) return "The split doesn't add up to the amount";
}
