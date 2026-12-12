import { monthName } from "../../../lib/dates";
import { formatCents } from "../../../lib/money";
import type { PlanCategory } from "./use-plan-month";

type Target = NonNullable<PlanCategory["target"]>;

/** "$800.00 every month", "$6,000.00 every July", "$40,000.00 by June 2028". */
export function describeTarget(target: Target) {
  const amount = formatCents(target.amount);
  if (target.type === "monthly" || !target.date) return `${amount} every month`;
  if (target.type === "yearly") return `${amount} every ${monthName(target.date, { year: false })}`;
  return `${amount} by ${monthName(target.date)}`;
}
