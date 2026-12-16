import { FieldRow } from "../../../components/field-row";
import { AccountPicker } from "../shared/account-picker";
import { CategoryPicker } from "../shared/category-picker";
import type { Account } from "../shared/use-accounts";
import { PayeeField } from "./payee-field";
import type { Draft } from "./transaction-draft";

type PaymentFieldsProps = {
  draft: Draft;
  account: Account | undefined;
  onChange: (patch: Partial<Draft>) => void;
};

/** Payee, category and account of an expense or income. */
export function PaymentFields({ draft, account, onChange }: PaymentFieldsProps) {
  // Tracking accounts don't use categories; a split picks them per line.
  const showCategory = account?.onBudget !== false && !draft.split;

  return (
    <>
      <FieldRow label="Payee">
        <PayeeField
          value={draft.payee}
          onChange={(payee) =>
            onChange({
              payee: payee.name,
              categoryId: (!draft.split && payee.defaultCategoryId) || draft.categoryId,
            })
          }
        />
      </FieldRow>
      {showCategory && (
        <FieldRow label="Category">
          <CategoryPicker
            value={draft.categoryId}
            onChange={(categoryId) => onChange({ categoryId })}
          />
        </FieldRow>
      )}
      <FieldRow label="Account">
        <AccountPicker
          value={draft.accountId}
          onChange={(picked) =>
            onChange({ accountId: picked.id, split: picked.onBudget ? draft.split : null })
          }
        />
      </FieldRow>
    </>
  );
}
