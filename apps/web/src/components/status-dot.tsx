const toneColors = {
  ok: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-rose-500",
  unknown: "bg-stone-400",
} as const;

type StatusDotProps = {
  tone: keyof typeof toneColors;
  label: string;
  /** false = just the dot, with the label as a tooltip. */
  showLabel?: boolean;
};

export function StatusDot({ tone, label, showLabel = true }: StatusDotProps) {
  return (
    <div title={label} className="flex items-center gap-2 text-xs text-stone-500">
      <span className={`size-2 shrink-0 rounded-full ${toneColors[tone]}`} />
      {showLabel ? label : <span className="sr-only">{label}</span>}
    </div>
  );
}
