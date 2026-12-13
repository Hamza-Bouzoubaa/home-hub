import { FieldRow } from "../../../components/field-row";
import { AccountPicker } from "../shared/account-picker";
import { CategoryPicker } from "../shared/category-picker";
import type { Draft } from "./transaction-draft";

type TransferFieldsProps = {
  draft: Draft;
  needsCategory: boolean;
  onChange: (patch: Partial<Draft>) => void;
};

/** From, To, and a category only when the money leaves the budget. */
export function TransferFields({ draft, needsCategory, onChange }: TransferFieldsProps) {
  return (
    <>
      <FieldRow label="From">
        <AccountPicker
          value={draft.accountId}
          onChange={(account) => onChange({ accountId: account.id })}
        />
      </FieldRow>
      <FieldRow label="To">
        <AccountPicker
          value={draft.transferAccountId}
          onChange={(account) => onChange({ transferAccountId: account.id })}
        />
      </FieldRow>
      {needsCategory && (
        <FieldRow label="Category" tone="attention">
          <CategoryPicker
            value={draft.categoryId}
            onChange={(categoryId) => onChange({ categoryId })}
            placeholder="The money leaves the budget: pick a category"
          />
        </FieldRow>
      )}
    </>
  );
}
