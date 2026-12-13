import type { Color } from "../lib/accent";

const sizes = { sm: "size-7 *:size-4.5", md: "size-10 *:size-7" };

type SwatchPickerProps<Choice extends Color> = {
  colors: Choice[];
  value: Color;
  onChange: (color: Choice) => void;
  /** Names the group for screen readers, e.g. "Alex's colour". */
  label: string;
  size?: keyof typeof sizes;
};

/** A row of colour dots; the chosen one gets a ring. */
export function SwatchPicker<Choice extends Color>({
  colors,
  value,
  onChange,
  label,
  size = "md",
}: SwatchPickerProps<Choice>) {
  return (
    <fieldset className="flex min-w-0 flex-wrap gap-1">
      <legend className="sr-only">{label}</legend>
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={color}
          aria-pressed={color === value}
          onClick={() => onChange(color)}
          style={{ color: `var(--color-${color}-500)` }}
          className={`group flex items-center justify-center rounded-full ${sizes[size]}`}
        >
          <span className="rounded-full bg-current ring-current ring-offset-2 ring-offset-white group-aria-pressed:ring-2 dark:ring-offset-stone-900" />
        </button>
      ))}
    </fieldset>
  );
}
