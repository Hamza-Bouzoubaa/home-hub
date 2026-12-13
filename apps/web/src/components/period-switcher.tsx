type PeriodSwitcherProps = {
  /** "December 2026", "Dec 7 – 13". */
  label: string;
  /** "month", "week": names the arrows for screen readers. */
  unit: string;
  onPrevious: () => void;
  onNext: () => void;
  /** Shown as a "Today" button when the period isn't the current one. */
  onToday?: () => void;
};

const arrow =
  "flex size-10 items-center md:size-11 justify-center rounded-full text-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800";

/** Previous / next arrows around a period's name, and a way back to today. */
export function PeriodSwitcher({ label, unit, onPrevious, onNext, onToday }: PeriodSwitcherProps) {
  return (
    <div className="relative flex items-center justify-center gap-1 md:justify-start">
      <button type="button" aria-label={`Previous ${unit}`} onClick={onPrevious} className={arrow}>
        ‹
      </button>
      <h2 className="min-w-36 text-center text-lg font-semibold md:min-w-40">{label}</h2>
      <button type="button" aria-label={`Next ${unit}`} onClick={onNext} className={arrow}>
        ›
      </button>
      {onToday && (
        <button
          type="button"
          onClick={onToday}
          // Out of the flow on phones, so the label stays centred between the arrows.
          className="absolute right-0 h-8 rounded-full px-2.5 text-xs font-medium ring-1 ring-stone-200 hover:bg-stone-100 md:static md:ml-1 md:h-9 md:px-3 md:text-sm dark:ring-stone-700 dark:hover:bg-stone-800"
        >
          Today
        </button>
      )}
    </div>
  );
}
