import { ProgressBar } from "../../../components/progress-bar";
import { formatCents } from "../../../lib/money";
import { describeTarget } from "./describe-target";
import type { PlanCategory } from "./use-plan-month";

/** Bar and one line under a category with a target. No target, no bar. */
export function TargetProgress({ category }: { category: PlanCategory }) {
  const { target } = category;
  if (!target) return null;
  // Monthly: how much of this month's amount is assigned. Others: how close the savings are.
  const funded = target.type === "monthly" ? category.assigned : category.available;
  const short = target.needed > 0;

  return (
    <div className="mt-1 flex max-w-64 flex-col gap-1">
      <ProgressBar
        value={funded / target.amount}
        tone={short ? "attention" : "ok"}
        label={`${category.name} target`}
      />
      <p className="truncate text-xs text-stone-500">
        {short ? `${formatCents(target.needed)} more needed` : "Funded"} · {describeTarget(target)}
      </p>
    </div>
  );
}
