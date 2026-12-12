import type { FocusEvent, KeyboardEvent } from "react";
import { TextInput } from "../../components/text-input";

type NameInputProps = {
  /** The saved name; "" when there is none yet. */
  value: string;
  onSave: (name: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
};

/** Edits a name in place and saves it on Enter or when the field loses focus. */
export function NameInput({ value, onSave, label, placeholder, className }: NameInputProps) {
  function save(event: FocusEvent<HTMLInputElement>) {
    const name = event.target.value.trim();
    // A name can't be removed, only changed: an emptied field goes back to the saved one.
    if (!name) event.target.value = value;
    else if (name !== value) onSave(name);
  }

  function blurOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") event.currentTarget.blur();
  }

  return (
    <TextInput
      // Remounts with the new name once it is saved (here or on the other device).
      key={value}
      defaultValue={value}
      aria-label={label}
      placeholder={placeholder}
      maxLength={40}
      onBlur={save}
      onKeyDown={blurOnEnter}
      className={className}
    />
  );
}
