import type { RegisterTransaction } from "./use-register";

type ClearedToggleProps = { status: RegisterTransaction["status"]; onToggle: () => void };

/** Status circle: empty = uncleared, ticked = cleared (seen on the statement), lock = reconciled. */
export function ClearedToggle({ status, onToggle }: ClearedToggleProps) {
  if (status === "reconciled") {
    return (
      <span title="Reconciled" className="flex size-11 shrink-0 items-center justify-center">
        🔒
      </span>
    );
  }
  const cleared = status === "cleared";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={cleared}
      aria-label={cleared ? "Cleared" : "Not cleared yet"}
      className="flex size-11 shrink-0 items-center justify-center"
    >
      <span
        className={`flex size-6 items-center justify-center rounded-full text-sm text-white ${cleared ? "bg-emerald-600" : "ring-2 ring-stone-300 ring-inset dark:ring-stone-600"}`}
      >
        {cleared && "✓"}
      </span>
    </button>
  );
}
