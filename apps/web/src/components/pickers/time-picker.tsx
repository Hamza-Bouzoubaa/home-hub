import { useState } from "react";
import { formatTime } from "../../features/calendar/calendar-format";
import { Button } from "../button";
import { Sheet } from "../sheet";

type TimePickerProps = {
  label: string;
  /** Wall time, HH:MM. No date or time zone conversion. */
  value: string;
  onChange: (time: string) => void;
};

export function TimePicker({ label, value, onChange }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const text = formatTime(value);
  return (
    <>
      <button
        type="button"
        aria-label={`${label}: ${text}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-stone-100 text-sm font-semibold whitespace-nowrap tabular-nums hover:ring-1 hover:ring-(--accent-500) dark:bg-stone-800"
      >
        <svg
          aria-hidden="true"
          className="hidden sm:block"
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <circle cx="10" cy="10" r="8" />
          <path d="M10 5v5l3 2" />
        </svg>
        {text}
      </button>
      <Sheet compact open={open} onClose={() => setOpen(false)} title={label}>
        <TimePanel
          value={value}
          onChange={(time) => {
            onChange(time);
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}

const pad = (number: number) => String(number).padStart(2, "0");
const hours = Array.from({ length: 12 }, (_, i) => i + 1);
const minutes = Array.from({ length: 12 }, (_, i) => i * 5);
const segment =
  "rounded-xl bg-stone-100 aria-pressed:bg-(--accent-600) aria-pressed:text-white dark:bg-stone-800 dark:aria-pressed:bg-(--accent-600)";

/** Keep edits local until Apply, so Escape or tapping outside leaves the event untouched. */
function TimePanel({ value, onChange }: Omit<TimePickerProps, "label">) {
  const [hour, setHour] = useState(Number(value.slice(0, 2)) % 12 || 12);
  const [minute, setMinute] = useState(Number(value.slice(3)));
  const [pm, setPm] = useState(value >= "12:00");
  const [pickingHour, setPickingHour] = useState(true);
  const time = `${pad((hour % 12) + (pm ? 12 : 0))}:${pad(minute)}`;

  return (
    <div className="mx-auto max-w-sm tabular-nums">
      <div className="flex items-center justify-center gap-2 text-4xl font-semibold">
        <button
          type="button"
          aria-label={`Hour: ${hour}`}
          aria-pressed={pickingHour}
          onClick={() => setPickingHour(true)}
          className={`${segment} h-20 w-20`}
        >
          {pad(hour)}
        </button>
        <span aria-hidden="true" className="text-stone-400">
          :
        </span>
        <button
          type="button"
          aria-label={`Minute: ${minute}`}
          aria-pressed={!pickingHour}
          onClick={() => setPickingHour(false)}
          className={`${segment} h-20 w-20`}
        >
          {pad(minute)}
        </button>
        <div className="grid gap-1 text-sm">
          <button
            type="button"
            aria-pressed={!pm}
            onClick={() => setPm(false)}
            className={`${segment} h-10 w-14`}
          >
            AM
          </button>
          <button
            type="button"
            aria-pressed={pm}
            onClick={() => setPm(true)}
            className={`${segment} h-10 w-14`}
          >
            PM
          </button>
        </div>
      </div>
      <div className="my-2 flex h-11 items-center justify-between">
        <p aria-live="polite" className="text-sm text-stone-600 dark:text-stone-300">
          {pickingHour ? "Choose hour" : "Choose minute"}
        </p>
        {!pickingHour && (
          <div className="flex">
            <Button
              variant="ghost"
              aria-label="Subtract one minute"
              onClick={() => setMinute((minute + 59) % 60)}
            >
              −1
            </Button>
            <Button
              variant="ghost"
              aria-label="Add one minute"
              onClick={() => setMinute((minute + 1) % 60)}
            >
              +1
            </Button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {(pickingHour ? hours : minutes).map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`${pickingHour ? "Hour" : "Minute"} ${number}`}
            aria-pressed={number === (pickingHour ? hour : minute)}
            data-autofocus={(pickingHour && number === hour) || undefined}
            className={`${segment} h-12 font-medium hover:ring-1 hover:ring-(--accent-500)`}
            onClick={() => {
              if (pickingHour) {
                setHour(number);
                setPickingHour(false);
              } else setMinute(number);
            }}
          >
            {pickingHour ? number : pad(number)}
          </button>
        ))}
      </div>
      <Button className="mt-5 w-full" onClick={() => onChange(time)}>
        Set {formatTime(time)}
      </Button>
    </div>
  );
}
