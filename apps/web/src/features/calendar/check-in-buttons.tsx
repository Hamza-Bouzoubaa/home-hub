import type { CheckIn } from "./use-occurrences";

type Status = CheckIn["status"];

type CheckInButtonsProps = {
  status: Status;
  /** Not happened yet: only Skip makes sense. */
  isFuture: boolean;
  onChange: (status: Status) => void;
};

const base = "min-h-14 rounded-2xl text-[17px] font-bold transition";
const idle = "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300";

/** Done and Skip, big; tapping the chosen one again clears it. */
export function CheckInButtons({ status, isFuture, onChange }: CheckInButtonsProps) {
  const toggle = (next: NonNullable<Status>) => onChange(status === next ? null : next);
  const skipped = status === "skipped";

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {!isFuture && (
        <button
          type="button"
          aria-pressed={status === "done"}
          onClick={() => toggle("done")}
          className={`${base} ${status === "done" ? "bg-(--accent-700) text-white dark:bg-(--accent-500) dark:text-stone-950" : idle}`}
        >
          {status === "done" ? "✓ Done" : "Done"}
        </button>
      )}
      <button
        type="button"
        aria-pressed={skipped}
        onClick={() => toggle("skipped")}
        className={`${base} ${isFuture ? "col-span-2" : ""} ${skipped ? "bg-stone-100 text-stone-900 line-through ring-2 ring-stone-700 ring-inset dark:bg-stone-800 dark:text-stone-100 dark:ring-stone-300" : idle}`}
      >
        {skipped ? "Skipped" : "Skip"}
      </button>
    </div>
  );
}
