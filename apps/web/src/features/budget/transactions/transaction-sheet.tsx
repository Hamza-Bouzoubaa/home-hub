import { Sheet } from "../../../components/sheet";
import type { RegisterTransaction } from "../accounts/use-register";
import { useAccounts } from "../shared/use-accounts";
import { lastAccountId } from "./last-account";
import { TransactionForm } from "./transaction-form";

type TransactionSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Edit this one; otherwise a new transaction. */
  transaction?: RegisterTransaction;
  /** For a new one: the register's account, else the last one used here, else the first budget account. */
  accountId?: number;
};

export function TransactionSheet({ open, onClose, transaction, accountId }: TransactionSheetProps) {
  const { data: accounts } = useAccounts();
  const defaultAccountId =
    accountId ?? lastAccountId() ?? accounts?.find((account) => account.onBudget)?.id;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={transaction ? "Edit transaction" : "New transaction"}
    >
      <TransactionForm transaction={transaction} accountId={defaultAccountId} onDone={onClose} />
    </Sheet>
  );
}
