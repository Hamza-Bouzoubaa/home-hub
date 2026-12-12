import { MoneyPill } from "../../../components/money-pill";
import type { MoveEnd, MoveOption } from "./move-options";

type MoveEndPickerProps = {
  label: string;
  options: MoveOption[];
  value: MoveEnd | undefined;
  onChange: (end: MoveEnd) => void;
};

/** "From" or "To" of a move: a native picker (the phone's own wheel) and that side's money. */
export function MoveEndPicker({ label, options, value, onChange }: MoveEndPickerProps) {
  const selected = options.find((option) => option.end === value);
  return (
    <label className="flex items-center gap-3 rounded-2xl px-3 py-2 ring-1 ring-stone-200 dark:ring-stone-700">
      <span className="w-10 shrink-0 text-xs font-medium tracking-wide text-stone-500 uppercase">
        {label}
      </span>
      <select
        value={value ?? ""}
        onChange={(event) => {
          const end = event.target.value;
          onChange(end === "ready_to_assign" ? end : Number(end));
        }}
        className="h-10 min-w-0 flex-1 bg-transparent text-base font-medium outline-none"
      >
        <option value="" disabled>
          Pick a category
        </option>
        {options.map((option) => (
          <option key={option.end} value={option.end}>
            {option.emoji} {option.name}
          </option>
        ))}
      </select>
      {selected && <MoneyPill cents={selected.available} />}
    </label>
  );
}
