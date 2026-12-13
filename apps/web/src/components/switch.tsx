type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  /** For a switch whose row already shows the label: screen readers still hear it. */
  hideLabel?: boolean;
};

export function Switch({ checked, onChange, label, hideLabel = false }: SwitchProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span className="relative h-6 w-10 rounded-full bg-stone-300 transition peer-checked:bg-(--accent-500) peer-focus-visible:ring-2 peer-focus-visible:ring-(--accent-500) after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4 dark:bg-stone-700" />
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
    </label>
  );
}
