import { WEEKDAYS } from "./calendar-format";

type WeekdayPickerProps = { value: number[]; onChange: (weekdays: number[]) => void };

/** M T W T F S S: the days a weekly event happens on, any number of them. */
export function WeekdayPicker({ value, onChange }: WeekdayPickerProps) {
  function toggle(iso: number) {
    onChange(value.includes(iso) ? value.filter((day) => day !== iso) : [...value, iso].sort());
  }

  return (
    <fieldset className="flex justify-between" aria-label="Days">
      {WEEKDAYS.map((day) => (
        <button
          key={day.iso}
          type="button"
          aria-label={day.name}
          aria-pressed={value.includes(day.iso)}
          onClick={() => toggle(day.iso)}
          className="flex size-11 items-center justify-center rounded-full bg-stone-100 text-sm font-semibold text-stone-500 transition aria-pressed:bg-(--accent-600) aria-pressed:text-white dark:bg-stone-800 dark:text-stone-400 dark:aria-pressed:bg-(--accent-500) dark:aria-pressed:text-stone-950"
        >
          {day.letter}
        </button>
      ))}
    </fieldset>
  );
}
