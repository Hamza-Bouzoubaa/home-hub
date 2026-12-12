import { Combobox } from "../../../components/combobox";
import { useCategories } from "./use-categories";

type CategoryPickerProps = {
  value: number | null;
  onChange: (categoryId: number) => void;
  placeholder?: string;
};

/** Every visible category, grouped, with Ready to Assign first for income. */
export function CategoryPicker({
  value,
  onChange,
  placeholder = "Pick a category",
}: CategoryPickerProps) {
  const { data } = useCategories();
  const items = [
    ...(data?.readyToAssign ? [{ ...data.readyToAssign, group: "Income" }] : []),
    ...(data?.groups ?? [])
      .filter((group) => !group.hidden)
      .flatMap((group) =>
        group.categories
          .filter((category) => !category.hidden)
          .map((category) => ({ ...category, group: group.name })),
      ),
  ];

  return (
    <Combobox
      items={items}
      value={items.find((category) => category.id === value)}
      onChange={(category) => onChange(category.id)}
      itemKey={(category) => category.id}
      itemText={(category) => category.name}
      itemGroup={(category) => category.group}
      renderItem={(category) => (
        <span className="flex min-w-0 items-center gap-2">
          <span aria-hidden>{category.emoji}</span>
          <span className="truncate">{category.name}</span>
        </span>
      )}
      placeholder={placeholder}
    />
  );
}
