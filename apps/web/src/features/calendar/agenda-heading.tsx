type AgendaHeadingProps = {
  /** "Saturday, December 12", "Mon 7". */
  title: string;
  isToday: boolean;
  /** Shows "+ Add" for a new event on this day. */
  onAdd?: () => void;
};

/** The heading above a day's agenda. */
export function AgendaHeading({ title, isToday, onAdd }: AgendaHeadingProps) {
  return (
    <h3 className="mx-0.5 mt-3.5 mb-2 flex items-center gap-2 text-[15px] font-semibold">
      {title}
      {isToday && (
        <span className="rounded-full bg-(--accent-100) px-2 py-0.5 text-[11px] font-bold text-(--accent-700) dark:bg-(--accent-500)/20 dark:text-(--accent-200)">
          Today
        </span>
      )}
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="-my-3 ml-auto h-11 px-1 text-[13px] font-semibold text-(--accent-700) dark:text-(--accent-200)"
        >
          + Add
        </button>
      )}
    </h3>
  );
}
