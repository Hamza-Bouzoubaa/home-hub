import { useEffect } from "react";

const MAX_CENTS = 99_999_999_99;
const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "⌫"] as const;

/** Digits fill from the right like a card terminal: 8, 6, 4, 2 → $86.42. "00" adds whole dollars. */
function press(cents: number, key: string) {
  if (key === "⌫") return Math.floor(cents / 10);
  const next = cents * 10 ** key.length + Number(key);
  return next > MAX_CENTS ? cents : next;
}

type AmountKeypadProps = { cents: number; onChange: (cents: number) => void };

/** On-screen keypad for amounts. A physical keyboard works too, unless a text field has focus. */
export function AmountKeypad({ cents, onChange }: AmountKeypadProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (target.matches("input, textarea, select")) return;
      if (/^\d$/.test(event.key)) onChange(press(cents, event.key));
      if (event.key === "Backspace") onChange(press(cents, "⌫"));
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [cents, onChange]);

  return (
    <div className="grid grid-cols-3 gap-2">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(press(cents, key))}
          aria-label={key === "⌫" ? "Delete digit" : key}
          className="h-14 rounded-2xl bg-stone-100 text-xl font-medium tabular-nums active:bg-stone-200 dark:bg-stone-800 dark:active:bg-stone-700"
        >
          {key}
        </button>
      ))}
    </div>
  );
}
