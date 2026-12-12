import { Sheet } from "../../../components/sheet";
import type { Account } from "../shared/use-accounts";
import { AccountForm } from "./account-form";

type AccountSheetProps = { open: boolean; onClose: () => void; account?: Account };

export function AccountSheet({ open, onClose, account }: AccountSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={account ? "Edit account" : "Add an account"}>
      <AccountForm account={account} onDone={onClose} />
    </Sheet>
  );
}
