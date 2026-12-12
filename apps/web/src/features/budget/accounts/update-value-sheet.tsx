import { Sheet } from "../../../components/sheet";
import type { Account } from "../shared/use-accounts";
import { UpdateValueForm } from "./update-value-form";

type UpdateValueSheetProps = { account: Account; open: boolean; onClose: () => void };

export function UpdateValueSheet({ account, open, onClose }: UpdateValueSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Update value">
      <UpdateValueForm account={account} onDone={onClose} />
    </Sheet>
  );
}
