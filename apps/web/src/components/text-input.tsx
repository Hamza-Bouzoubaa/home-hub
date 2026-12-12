import type { ComponentProps } from "react";

/** 44px tall like Button. 16px text on phones: iOS zooms into any smaller field on focus. */
export function TextInput({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`h-11 min-w-0 rounded-xl border border-stone-200 bg-stone-50 px-3 text-base outline-none placeholder:text-stone-400 focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/20 sm:text-sm dark:border-stone-700 dark:bg-stone-950 ${className}`}
      {...props}
    />
  );
}
