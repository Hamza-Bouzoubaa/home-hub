import { useState } from "react";
import { addDays } from "../../features/calendar/calendar-dates";
import { monthName, shiftMonth, todayIso } from "../../lib/dates";
import { Button } from "../button";
import { Sheet } from "../sheet";
import { DayGrid } from "./day-grid";
import { MonthGrid } from "./month-grid";

type DatePickerProps = {
  label: string;
  id?: string;
  /** YYYY-MM-DD, or an empty string for an optional field. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  clearable?: boolean;
  placeholder?: string;
};

const dateText = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function DatePicker({ id, placeholder = "Pick date", ...props }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const text = props.value ? dateText.format(new Date(props.value)) : placeholder;
  return (
    <>
      <button
        type="button"
        id={id}
        aria-label={`${props.label}: ${text}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-2.5 text-sm font-medium hover:border-(--accent-500) focus-visible:outline-(--accent-500) dark:border-stone-700 dark:bg-stone-950"
      >
        <svg
          aria-hidden="true"
          width="17"
          height="17"
          className="shrink-0 text-(--accent-600) dark:text-(--accent-200)"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <rect x="2.5" y="4" width="15" height="14" rx="3" />
          <path d="M6 2v4m8-4v4M3 8.5h14m-10.5 4h2" />
        </svg>
        <span className={`truncate ${!props.value ? "text-stone-500 dark:text-stone-400" : ""}`}>
          {text}
        </span>
      </button>
      <DateDialog {...props} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

type DialogProps = DatePickerProps & { open: boolean; onClose: () => void; monthOnly?: boolean };

/** Period headings open the same calendar without rendering a second form control. */
export function DateDialog({ open, onClose, label, ...props }: DialogProps) {
  return (
    <Sheet compact open={open} onClose={onClose} title={label}>
      <CalendarPanel
        {...props}
        onChange={(value) => {
          props.onChange(value);
          onClose();
        }}
      />
    </Sheet>
  );
}

function CalendarPanel({
  value,
  onChange,
  min = "",
  clearable,
  monthOnly,
}: Omit<DialogProps, "open" | "onClose" | "label">) {
  const today = todayIso();
  const initial = value || today;
  const [month, setMonth] = useState((initial < min ? min : initial).slice(0, 7));
  const [months, setMonths] = useState(!!monthOnly);
  const unit = months ? "year" : "month";
  const year = month.slice(0, 4);
  const earliest = min.slice(0, 7) || "1000-01";
  const arrow =
    "size-11 rounded-xl text-2xl hover:bg-stone-100 disabled:opacity-25 dark:hover:bg-stone-800";

  return (
    <div className="mx-auto max-w-sm">
      <div className="mb-2 flex items-center justify-between rounded-2xl bg-stone-100 p-1 dark:bg-stone-800">
        <button
          type="button"
          aria-label={`Previous ${unit}`}
          className={arrow}
          disabled={months ? year <= earliest.slice(0, 4) : month <= earliest}
          onClick={() => setMonth(shiftMonth(month, months ? -12 : -1))}
        >
          ‹
        </button>
        <button
          type="button"
          disabled={monthOnly}
          className="h-11 px-3 font-semibold"
          onClick={() => setMonths(!months)}
        >
          <span aria-live="polite">{months ? year : monthName(month)}</span>
          {!monthOnly && (
            <span aria-hidden="true" className="ml-2 text-stone-500">
              {months ? "⌃" : "⌄"}
            </span>
          )}
        </button>
        <button
          type="button"
          aria-label={`Next ${unit}`}
          className={arrow}
          disabled={months ? year === "9999" : month === "9999-12"}
          onClick={() => setMonth(shiftMonth(month, months ? 12 : 1))}
        >
          ›
        </button>
      </div>
      {months ? (
        <MonthGrid
          year={year}
          min={earliest}
          selected={month}
          onPick={(next) => {
            if (monthOnly) return onChange(next);
            setMonth(next);
            setMonths(false);
          }}
        />
      ) : (
        <DayGrid
          month={month}
          today={today}
          value={value}
          min={min}
          onPick={onChange}
          onBrowse={setMonth}
        />
      )}
      <div className="mt-3 flex gap-2 border-t border-stone-200 pt-3 dark:border-stone-800">
        {monthOnly ? (
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => onChange(today.slice(0, 7))}
          >
            This month
          </Button>
        ) : (
          [today, addDays(today, 1)].map((date) => (
            <Button
              key={date}
              variant="secondary"
              className="flex-1 px-2!"
              disabled={date < min}
              onClick={() => onChange(date)}
            >
              {date === today ? "Today" : "Tomorrow"}
            </Button>
          ))
        )}
        {clearable && value && (
          <Button variant="ghost" className="px-2!" onClick={() => onChange("")}>
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
