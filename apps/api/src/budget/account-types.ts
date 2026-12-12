import type { accountType } from "../db/schema/budget";

export type AccountType = (typeof accountType.enumValues)[number];

// On-budget comes from the type, it isn't stored (see docs/design/ledger.html).
const onBudgetTypes: AccountType[] = ["chequing", "savings", "credit_card"];

/** On-budget accounts hold the money being budgeted; the rest only track a value. */
export function isOnBudget(type: AccountType) {
  return onBudgetTypes.includes(type);
}
