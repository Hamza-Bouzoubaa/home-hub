import { type FormEvent, useId, useState } from "react";
import { Button } from "../../../components/button";
import { DatePicker } from "../../../components/pickers/date-picker";
import { SegmentedControl } from "../../../components/segmented-control";
import { Sheet } from "../../../components/sheet";
import { Switch } from "../../../components/switch";
import { TextInput } from "../../../components/text-input";
import { errorMessage } from "../../../lib/error-message";
import { parseDollars } from "./parse-dollars";
import type { PlanCategory } from "./use-plan-month";
import { useAddCategory, useUpdateCategory } from "./use-save-category";

type TargetChoice = "none" | "monthly" | "yearly" | "by_date";

const targetChoices: { value: TargetChoice; label: string }[] = [
  { value: "none", label: "None" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "by_date", label: "By date" },
];

const amountLabels = { monthly: "Assign every month", yearly: "Every year", by_date: "Goal" };

type CategorySheetProps = { onClose: () => void } & (
  | { category: PlanCategory }
  | { groupId: number }
);

/** Edit a category (name, emoji, target, hidden), or add one to a group. */
export function CategorySheet(props: CategorySheetProps) {
  const category = "category" in props ? props.category : undefined;
  const [emoji, setEmoji] = useState(category?.emoji ?? "");
  const [name, setName] = useState(category?.name ?? "");
  const [hidden, setHidden] = useState(category?.hidden ?? false);
  const [targetType, setTargetType] = useState<TargetChoice>(category?.target?.type ?? "none");
  const [amount, setAmount] = useState(
    category?.target ? (category.target.amount / 100).toFixed(2) : "",
  );
  const [date, setDate] = useState(category?.target?.date ?? "");
  const [problem, setProblem] = useState("");
  const fieldId = useId();
  const add = useAddCategory();
  const update = useUpdateCategory();
  const saving = category ? update : add;
  const missingDate = (targetType === "yearly" || targetType === "by_date") && !date;

  function save(event: FormEvent) {
    event.preventDefault();
    if (missingDate) return;
    const fields = { name, emoji: emoji.trim() || null };
    if ("groupId" in props) {
      add.mutate({ groupId: props.groupId, ...fields }, { onSuccess: props.onClose });
      return;
    }
    const cents = parseDollars(amount);
    if (targetType !== "none" && !cents) {
      return setProblem("Enter the target amount, like 800 or 800.00.");
    }
    const target =
      targetType === "none" || !cents
        ? null
        : targetType === "monthly"
          ? { type: targetType, amount: cents }
          : { type: targetType, amount: cents, date };
    // Only regular categories have targets; card payments just follow the card.
    const { id, kind } = props.category;
    const changes = { id, ...fields, hidden, ...(kind === "regular" && { target }) };
    update.mutate(changes, { onSuccess: props.onClose });
  }

  return (
    <Sheet open onClose={props.onClose} title={category ? "Edit category" : "New category"}>
      <form onSubmit={save} className="flex flex-col gap-4">
        <div className="flex gap-2">
          <TextInput
            aria-label="Emoji"
            placeholder="🙂"
            maxLength={16}
            value={emoji}
            onChange={(event) => setEmoji(event.target.value)}
            className="w-14 text-center"
          />
          <TextInput
            aria-label="Name"
            placeholder="Category name"
            required
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="flex-1"
          />
        </div>
        {category?.kind === "regular" && (
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Target</legend>
            <SegmentedControl options={targetChoices} value={targetType} onChange={setTargetType} />
            {targetType !== "none" && (
              <div className="grid gap-2 min-[400px]:grid-flow-col min-[400px]:auto-cols-fr">
                <div className="flex min-w-0 flex-col gap-1">
                  <label htmlFor={`${fieldId}-amount`} className="text-xs text-stone-500">
                    {amountLabels[targetType]}
                  </label>
                  <TextInput
                    id={`${fieldId}-amount`}
                    inputMode="decimal"
                    placeholder="$0.00"
                    required
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                  />
                </div>
                {targetType !== "monthly" && (
                  <div className="flex min-w-0 flex-col gap-1">
                    <label htmlFor={`${fieldId}-date`} className="text-xs text-stone-500">
                      {targetType === "yearly" ? "Next due" : "By"}
                    </label>
                    <DatePicker
                      id={`${fieldId}-date`}
                      label={targetType === "yearly" ? "Next due" : "Goal date"}
                      value={date}
                      onChange={setDate}
                    />
                  </div>
                )}
              </div>
            )}
          </fieldset>
        )}
        {category && <Switch checked={hidden} onChange={setHidden} label="Hide from the plan" />}
        {(problem || saving.isError) && (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            {problem || errorMessage(saving.error)}
          </p>
        )}
        <Button type="submit" disabled={saving.isPending || missingDate}>
          {category ? "Save" : "Add category"}
        </Button>
      </form>
    </Sheet>
  );
}
