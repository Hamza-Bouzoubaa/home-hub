import { useState } from "react";
import { DateDialog } from "./pickers/date-picker";

type PeriodSwitcherProps = {
  /** "December 2026", "Dec 7 – 13". */
  label: string;
  /** "month", "week": names the arrows for screen readers. */
  unit: "month" | "week";
  value: string;
  onPick: (value: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  /** Shown as a "Today" button when the period isn't the current one. */
  onToday?: () => void;
};

const arrow =
  "flex size-10 items-center md:size-11 justify-center rounded-full text-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800";

/** Previous / next arrows around a period's name, and a way back to today. */
export function PeriodSwitcher({
  label,
  unit,
  value,
  onPick,
  onPrevious,
  onNext,
  onToday,
}: PeriodSwitcherProps) {
  const [open, setOpen] = useState(false);
  const title = unit === "month" ? "Choose month" : "Jump to date";
  return (
    <div className="relative flex items-center justify-center gap-1 md:justify-start">
      <button type="button" aria-label={`Previous ${unit}`} onClick={onPrevious} className={arrow}>
        ‹
      </button>
      <h2 className="min-w-0 text-center font-semibold md:min-w-40 md:text-lg">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${title}: ${label}`}
          className="min-h-11 rounded-xl px-1 hover:bg-stone-100 dark:hover:bg-stone-800"
          onClick={() => setOpen(true)}
        >
          {label}{" "}
          <span aria-hidden="true" className="text-stone-500">
            ⌄
          </span>
        </button>
      </h2>
      <DateDialog
        label={title}
        value={value}
        onChange={onPick}
        open={open}
        onClose={() => setOpen(false)}
        monthOnly={unit === "month"}
      />
      <button type="button" aria-label={`Next ${unit}`} onClick={onNext} className={arrow}>
        ›
      </button>
      {onToday && (
        <button
          type="button"
          onClick={onToday}
          className="ml-1 h-8 shrink-0 rounded-full px-2.5 text-xs font-medium ring-1 ring-stone-200 hover:bg-stone-100 md:h-9 md:px-3 md:text-sm dark:ring-stone-700 dark:hover:bg-stone-800"
        >
          Today
        </button>
      )}
    </div>
  );
}
