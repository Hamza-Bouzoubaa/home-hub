import { Combobox } from "../../../components/combobox";
import { type Payee, usePayees } from "./use-payees";

type PayeeFieldProps = {
  value: string | null;
  /** A new payee comes without a default category; it is created when the transaction saves. */
  onChange: (payee: Pick<Payee, "name" | "defaultCategoryId">) => void;
};

export function PayeeField({ value, onChange }: PayeeFieldProps) {
  const { data: payees = [] } = usePayees();
  const selected =
    value === null
      ? undefined
      : (payees.find((payee) => payee.name === value) ?? {
          id: 0,
          name: value,
          defaultCategoryId: null,
        });

  return (
    <Combobox
      items={payees}
      value={selected}
      onChange={onChange}
      onCreate={(name) => onChange({ name, defaultCategoryId: null })}
      itemKey={(payee) => payee.id}
      itemText={(payee) => payee.name}
      placeholder="Who was it?"
    />
  );
}
