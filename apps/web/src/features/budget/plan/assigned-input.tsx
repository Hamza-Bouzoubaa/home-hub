import { useRef, useState } from "react";
import { formatCents } from "../../../lib/money";
import { parseDollars } from "./parse-dollars";

/** "180" or "=180" sets the amount; "+20" and "-20" change it. null when it isn't an amount. */
function nextAmount(text: string, cents: number) {
  const [, sign = "", rest = ""] = text.trim().match(/^([+\-−=]?)(.*)$/) ?? [];
  const value = parseDollars(rest);
  if (value === null) return null;
  if (sign === "+") return cents + value;
  if (sign === "-" || sign === "−") return cents - value;
  return value;
}

type AssignedInputProps = { cents: number; onSave: (cents: number) => void; label: string };

/** Desktop Assigned cell. Enter or leaving the field saves, Escape cancels. */
export function AssignedInput({ cents, onSave, label }: AssignedInputProps) {
  // null while not editing: the field shows the formatted amount.
  const [draft, setDraft] = useState<string | null>(null);
  const cancelled = useRef(false);

  function finish() {
    const next = draft === null || cancelled.current ? null : nextAmount(draft, cents);
    cancelled.current = false;
    setDraft(null);
    if (next !== null && next !== cents) onSave(next);
  }

  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={draft ?? formatCents(cents)}
      onFocus={(event) => {
        setDraft((cents / 100).toFixed(2));
        // Select after React swaps in the raw amount, so typing replaces it.
        const input = event.currentTarget;
        requestAnimationFrame(() => input.select());
      }}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => {
        if (event.key === "Escape") cancelled.current = true;
        if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
      }}
      // Reads as plain text in the grid; the field only shows on hover and while editing.
      className="h-9 w-full rounded-lg border border-transparent bg-transparent px-3 text-right tabular-nums outline-none hover:border-stone-200 focus:border-(--accent-500) focus:bg-white focus:ring-2 focus:ring-(--accent-500)/20 dark:hover:border-stone-700 dark:focus:bg-stone-950"
    />
  );
}
