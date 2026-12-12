import { useState } from "react";
import { TextInput } from "../../../components/text-input";
import { CategoryPicker } from "../shared/category-picker";
import type { SplitLine } from "./transaction-draft";

type SplitLineRowProps = {
  line: SplitLine;
  onChange: (line: SplitLine) => void;
  onRemove: () => void;
};

export function SplitLineRow({ line, onChange, onRemove }: SplitLineRowProps) {
  // While focused, show exactly what was typed (so "12." survives); otherwise the formatted amount,
  // which also picks up changes made elsewhere (e.g. "put the rest on the last line").
  const formatted = line.cents ? (line.cents / 100).toFixed(2) : "";
  const [typed, setTyped] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-1 rounded-xl bg-stone-50 px-3 py-1 sm:flex-row sm:items-center sm:gap-2 dark:bg-stone-950">
      <div className="min-w-0 flex-1">
        <CategoryPicker
          value={line.categoryId}
          onChange={(categoryId) => onChange({ ...line, categoryId })}
        />
      </div>
      <div className="flex items-center gap-2 pb-2 sm:pb-0">
        <TextInput
          value={line.memo}
          onChange={(event) => onChange({ ...line, memo: event.target.value })}
          placeholder="Memo"
          aria-label="Line memo"
          className="w-full sm:w-28"
        />
        <TextInput
          inputMode="decimal"
          value={typed ?? formatted}
          onFocus={() => setTyped(formatted)}
          onChange={(event) => {
            setTyped(event.target.value);
            onChange({ ...line, cents: Math.round(Number(event.target.value) * 100) || 0 });
          }}
          onBlur={() => setTyped(null)}
          placeholder="0.00"
          aria-label="Line amount"
          className="w-28 shrink-0 text-right tabular-nums"
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove line"
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
