import type { ComponentProps } from "react";

/**
 * A borderless, right-aligned input for a FieldRow: the card around the rows is the only box.
 * 16px text on phones, as iOS zooms into smaller fields.
 */
export function FieldInput({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`h-11 w-full min-w-0 rounded-lg bg-transparent px-2 text-right text-base outline-none placeholder:text-stone-400 focus:bg-stone-100 sm:text-sm dark:focus:bg-stone-800 ${className}`}
      {...props}
    />
  );
}
