type SegmentedControlProps<Value extends string> = {
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

/** Pick one of a few options, e.g. Expense / Income / Transfer. */
export function SegmentedControl<Value extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <div className="flex rounded-xl bg-stone-100 p-1 dark:bg-stone-800">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="h-9 flex-1 rounded-lg text-sm font-medium text-stone-600 aria-pressed:bg-white aria-pressed:text-stone-900 aria-pressed:shadow-sm dark:text-stone-400 dark:aria-pressed:bg-stone-950 dark:aria-pressed:text-stone-100"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
