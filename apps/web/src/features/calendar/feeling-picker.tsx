import { FEELINGS } from "./feelings";

const labels = ["Awful", "Not great", "Okay", "Good", "Great"];

type FeelingPickerProps = { value: number | null; onChange: (feeling: number | null) => void };

/** "How was it?" as five emoji; tapping the chosen one again clears it. */
export function FeelingPicker({ value, onChange }: FeelingPickerProps) {
  return (
    <fieldset className="grid grid-cols-5 gap-2" aria-label="How was it?">
      {FEELINGS.map((emoji, index) => {
        const feeling = index + 1;
        return (
          <button
            key={emoji}
            type="button"
            aria-label={labels[index]}
            aria-pressed={value === feeling}
            onClick={() => onChange(value === feeling ? null : feeling)}
            className="h-13 rounded-2xl bg-stone-100 text-[26px] opacity-75 grayscale-60 transition aria-pressed:bg-(--accent-100) aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-(--accent-500) aria-pressed:grayscale-0 aria-pressed:ring-inset dark:bg-stone-800 dark:aria-pressed:bg-(--accent-500)/20"
          >
            {emoji}
          </button>
        );
      })}
    </fieldset>
  );
}
