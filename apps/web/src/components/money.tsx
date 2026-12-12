import { formatCents } from "../lib/money";

type MoneyProps = {
  cents: number;
  /** "auto" shows negative amounts in rose; "plain" keeps the surrounding colour. */
  tone?: "auto" | "plain";
  className?: string;
};

export function Money({ cents, tone = "auto", className = "" }: MoneyProps) {
  const color = tone === "auto" && cents < 0 ? "text-rose-600 dark:text-rose-400" : "";
  return <span className={`tabular-nums ${color} ${className}`}>{formatCents(cents)}</span>;
}
