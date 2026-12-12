const tones = { ok: "bg-emerald-500", attention: "bg-amber-500" };

type ProgressBarProps = {
  /** 0 to 1; anything outside is clamped. */
  value: number;
  tone?: keyof typeof tones;
  label: string;
};

export function ProgressBar({ value, tone = "ok", label }: ProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      className="h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
    >
      <div className={`h-full rounded-full ${tones[tone]}`} style={{ width: `${percent}%` }} />
    </div>
  );
}
