import { useState } from "react";
import { AmountKeypad } from "../../../components/amount-keypad";
import { Button } from "../../../components/button";
import { Money } from "../../../components/money";
import { Sheet } from "../../../components/sheet";
import { errorMessage } from "../../../lib/error-message";
import { formatCents } from "../../../lib/money";
import { useKeypadAmount } from "../plan/use-keypad-amount";
import type { PlanMonth } from "../plan/use-plan-month";
import { MoveEndPicker } from "./move-end-picker";
import { type MoveEnd, moveOptions } from "./move-options";
import { useMoveMoney } from "./use-move-money";

type MoveMoneySheetProps = {
  plan: PlanMonth;
  month: string;
  from?: MoveEnd;
  to?: MoveEnd;
  amount?: number;
  onClose: () => void;
};

/** Move any amount between two categories, or to and from Ready to Assign. */
export function MoveMoneySheet({ plan, month, onClose, ...initial }: MoveMoneySheetProps) {
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const { cents, keypadCents, setCents } = useKeypadAmount(initial.amount ?? 0);
  const move = useMoveMoney();
  const options = moveOptions(plan);
  const source = options.find((option) => option.end === from);
  const target = options.find((option) => option.end === to);

  return (
    <Sheet open onClose={onClose} title="Move money">
      <div className="flex flex-col gap-2">
        <MoveEndPicker label="From" options={options} value={from} onChange={setFrom} />
        <MoveEndPicker label="To" options={options} value={to} onChange={setTo} />
      </div>
      <p className="mt-4 text-center text-4xl font-semibold tabular-nums">{formatCents(cents)}</p>
      {/* Moving more than a category has is allowed; the preview turns rose to say so. */}
      <p className="mt-1 mb-4 h-5 text-center text-sm text-stone-500">
        {source && target && (
          <>
            {source.name} <Money cents={source.available - cents} className="font-medium" /> ·{" "}
            {target.name} <Money cents={target.available + cents} className="font-medium" />
          </>
        )}
      </p>
      <AmountKeypad cents={keypadCents} onChange={setCents} />
      {move.isError && (
        <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{errorMessage(move.error)}</p>
      )}
      <Button
        className="mt-4 w-full"
        disabled={
          from === undefined || to === undefined || from === to || cents === 0 || move.isPending
        }
        onClick={() =>
          from !== undefined &&
          to !== undefined &&
          move.mutate({ month, from, to, amount: cents }, { onSuccess: onClose })
        }
      >
        Move {formatCents(cents)}
      </Button>
    </Sheet>
  );
}
