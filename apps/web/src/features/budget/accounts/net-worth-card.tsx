import { Card } from "../../../components/card";
import { Money } from "../../../components/money";

type NetWorthCardProps = { budgetCents: number; trackingCents: number };

export function NetWorthCard({ budgetCents, trackingCents }: NetWorthCardProps) {
  const total = Math.abs(budgetCents) + Math.abs(trackingCents);
  const budgetShare = total ? (Math.abs(budgetCents) / total) * 100 : 0;

  return (
    <Card className="p-5">
      <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">Net worth</p>
      <Money cents={budgetCents + trackingCents} className="mt-1 block text-3xl font-semibold" />
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-(--accent-500)" /> Budget
          <Money cents={budgetCents} className="font-medium text-stone-900 dark:text-stone-100" />
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-stone-400" /> Tracking
          <Money cents={trackingCents} className="font-medium text-stone-900 dark:text-stone-100" />
        </span>
      </div>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-stone-300 dark:bg-stone-700">
        <div className="bg-(--accent-500)" style={{ width: `${budgetShare}%` }} />
      </div>
    </Card>
  );
}
