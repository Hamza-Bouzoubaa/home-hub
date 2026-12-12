import { Button } from "../../../components/button";
import { monthName } from "../../../lib/dates";
import { formatCents } from "../../../lib/money";

type ReadyToAssignBannerProps = {
  cents: number;
  month: string;
  /** Positive: give the money a job. */
  onAssign: () => void;
  /** Negative: take money back from a category. */
  onFix: () => void;
};

/** The money with no job yet, in one of three moods: waiting, all done, or over-assigned. */
export function ReadyToAssignBanner({ cents, month, onAssign, onFix }: ReadyToAssignBannerProps) {
  if (cents === 0) {
    return (
      <section className="flex items-center gap-4 rounded-2xl bg-(--accent-50) p-5 ring-1 ring-(--accent-200) dark:bg-(--accent-500)/10 dark:ring-(--accent-500)/30">
        <span aria-hidden className="text-4xl">
          🎉
        </span>
        <div>
          <p className="text-sm text-stone-500">Ready to Assign · {formatCents(0)}</p>
          <p className="text-xl font-semibold text-(--accent-700) dark:text-(--accent-200)">
            Every dollar has a job
          </p>
          <p className="text-sm text-stone-500">
            Nice work, you two. Enjoy {monthName(month, { year: false })}.
          </p>
        </div>
      </section>
    );
  }

  if (cents < 0) {
    return (
      <section className="flex items-center gap-4 rounded-2xl bg-rose-50 p-5 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30">
        <div className="flex-1">
          <p className="text-sm font-medium text-rose-700 dark:text-rose-300">Ready to Assign</p>
          <p className="text-3xl font-bold tracking-tight text-rose-600 tabular-nums dark:text-rose-400">
            {formatCents(cents)}
          </p>
          <p className="text-sm text-rose-700 dark:text-rose-300">
            You assigned more than you have. Take it back from a category.
          </p>
        </div>
        <Button variant="danger" onClick={onFix}>
          Fix it
        </Button>
      </section>
    );
  }

  return (
    <section className="flex items-center gap-4 rounded-2xl bg-linear-to-br from-(--accent-500) to-(--accent-700) p-5 text-white shadow-lg shadow-(--accent-600)/20">
      <div className="flex-1">
        <p className="text-sm font-medium text-white/85">Ready to Assign</p>
        <p className="text-3xl font-bold tracking-tight tabular-nums">{formatCents(cents)}</p>
        <p className="text-sm text-white/85">Give these dollars a job.</p>
      </div>
      <button
        type="button"
        onClick={onAssign}
        className="h-11 rounded-xl bg-white px-5 text-sm font-semibold text-(--accent-700) hover:bg-(--accent-50)"
      >
        Assign
      </button>
    </section>
  );
}
