import { type KeyboardEvent, type MouseEvent, type ReactNode, useState } from "react";
import { TextInput } from "./text-input";

type ComboboxProps<Item> = {
  items: Item[];
  value: Item | undefined;
  onChange: (item: Item) => void;
  itemKey: (item: Item) => string | number;
  /** What the search matches against. */
  itemText: (item: Item) => string;
  renderItem?: (item: Item) => ReactNode;
  /** Shows a heading above each run of items in the same group. */
  itemGroup?: (item: Item) => string | undefined;
  /** Offers "New …" for text that matches nothing exactly. */
  onCreate?: (text: string) => void;
  placeholder: string;
};

/** Pick one of many by typing to filter: payees, categories, accounts. Opens inline, no popover. */
export function Combobox<Item>({
  items,
  value,
  onChange,
  itemKey,
  itemText,
  renderItem = itemText,
  itemGroup,
  onCreate,
  placeholder,
}: ComboboxProps<Item>) {
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  if (query === null) {
    return (
      <button
        type="button"
        onClick={() => setQuery("")}
        className="flex min-h-11 w-full min-w-0 items-center text-left"
      >
        {value === undefined ? (
          <span className="text-stone-400">{placeholder}</span>
        ) : (
          renderItem(value)
        )}
      </button>
    );
  }

  const search = query.trim().toLowerCase();
  const matches = items.filter((item) => itemText(item).toLowerCase().includes(search));
  const canCreate =
    onCreate && search && !items.some((item) => itemText(item).toLowerCase() === search);
  const optionCount = matches.length + (canCreate ? 1 : 0);

  function pick(index: number) {
    const item = matches[index];
    if (item !== undefined) onChange(item);
    else if (canCreate) onCreate?.(query?.trim() ?? "");
    setQuery(null);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") setActive((active + 1) % Math.max(optionCount, 1));
    else if (event.key === "ArrowUp")
      setActive((active - 1 + optionCount) % Math.max(optionCount, 1));
    else if (event.key === "Enter" && optionCount) pick(active);
    else if (event.key === "Escape") setQuery(null);
    else return;
    // Keep Escape from closing the surrounding sheet, and Enter from submitting a form.
    event.preventDefault();
  }

  return (
    <div className="w-full py-2">
      <TextInput
        autoFocus
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setQuery(null)}
        placeholder={placeholder}
        className="w-full"
      />
      <ul className="mt-2 max-h-64 overflow-y-auto">
        {matches.map((item, index) => {
          const group = itemGroup?.(item);
          const startsGroup =
            group && (index === 0 || itemGroup?.(matches[index - 1] as Item) !== group);
          return (
            <li key={itemKey(item)}>
              {startsGroup && (
                <p className="px-2 pt-3 pb-1 text-xs font-medium tracking-wide text-stone-400 uppercase">
                  {group}
                </p>
              )}
              <button type="button" {...optionProps(index === active, () => pick(index))}>
                {renderItem(item)}
              </button>
            </li>
          );
        })}
        {canCreate && (
          <li>
            <button
              type="button"
              {...optionProps(active === matches.length, () => pick(matches.length))}
            >
              <span className="text-(--accent-700) dark:text-(--accent-200)">
                + New “{query.trim()}”
              </span>
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

/** Shared by item and "New …" options. `active` is the one Enter picks. */
function optionProps(active: boolean, onPick: () => void) {
  return {
    "data-active": active || undefined,
    // Keeps focus in the input: its blur would close the list before the click lands.
    onMouseDown: (event: MouseEvent) => event.preventDefault(),
    onClick: onPick,
    className:
      "flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-stone-100 data-active:bg-stone-100 dark:hover:bg-stone-800 dark:data-active:bg-stone-800",
  };
}
