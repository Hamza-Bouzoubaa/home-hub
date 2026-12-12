import { Money } from "../../../components/money";
import { shortDate } from "../shared/short-date";
import { ClearedToggle } from "./cleared-toggle";
import type { RegisterTransaction } from "./use-register";

export type CategoryNames = Map<number, { name: string; emoji: string | null }>;

type RegisterRowProps = {
  transaction: RegisterTransaction;
  categories: CategoryNames;
  onEdit: () => void;
  onToggleCleared: () => void;
};

const flag = "rounded-full px-2 py-0.5 text-xs font-medium";

/** One line of the register: status, date, who, where the money went, amount and balance. */
export function RegisterRow({
  transaction,
  categories,
  onEdit,
  onToggleCleared,
}: RegisterRowProps) {
  const { amount, lines, transferAccount, kind } = transaction;
  const title = transferAccount
    ? `⇄ ${amount < 0 ? "→" : "←"} ${transferAccount.name}`
    : kind === "opening_balance"
      ? "Opening balance"
      : kind === "adjustment"
        ? "Value update"
        : (transaction.payee ?? "No payee");
  const [line] = lines;
  const category = line?.categoryId ? categories.get(line.categoryId) : undefined;
  const needsCategory = lines.some((l) => l.categoryId === null);

  return (
    <li
      className={`flex items-center gap-1 pr-4 pl-1 ${needsCategory ? "bg-amber-50 dark:bg-amber-500/10" : ""}`}
    >
      <ClearedToggle status={transaction.status} onToggle={onToggleCleared} />
      <button
        type="button"
        onClick={onEdit}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left"
      >
        <span className="w-14 shrink-0 text-sm text-stone-500">{shortDate(transaction.date)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{title}</span>
          <span className="flex min-w-0 items-center gap-2 text-sm text-stone-500">
            {lines.length > 1 && (
              <span className={`${flag} bg-stone-100 dark:bg-stone-800`}>
                Split · {lines.length}
              </span>
            )}
            {needsCategory && (
              <span
                className={`${flag} bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300`}
              >
                Needs category
              </span>
            )}
            {lines.length === 1 && category && (
              <span className="truncate">
                {category.emoji} {category.name}
              </span>
            )}
            {transaction.memo && <span className="truncate">{transaction.memo}</span>}
          </span>
        </span>
        <span className="shrink-0 text-right">
          {/* Ordinary spending stays neutral; money coming in is green. */}
          <Money
            cents={amount}
            tone="plain"
            className={`block font-medium ${amount > 0 ? "text-emerald-700 dark:text-emerald-400" : ""}`}
          />
          <Money cents={transaction.balance} className="block text-sm text-stone-500" />
        </span>
      </button>
    </li>
  );
}
