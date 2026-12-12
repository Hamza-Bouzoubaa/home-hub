import { formatCents } from "../lib/money";

const tones = {
  positive: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  negative: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
  attention: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  zero: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400",
};

type MoneyPillProps = {
  cents: number;
  /** Defaults from the sign. Pass "attention" for "funded but short of its target". */
  tone?: keyof typeof tones;
};

export function MoneyPill({ cents, tone }: MoneyPillProps) {
  const resolved = tone ?? (cents > 0 ? "positive" : cents < 0 ? "negative" : "zero");
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-sm font-medium tabular-nums ${tones[resolved]}`}
    >
      {formatCents(cents)}
    </span>
  );
}
