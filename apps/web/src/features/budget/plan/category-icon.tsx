/** A category's emoji on a soft tile; its first letter when it has no emoji. */
export function CategoryIcon({ emoji, name }: { emoji: string | null; name: string }) {
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-lg font-semibold text-stone-500 dark:bg-stone-800"
    >
      {emoji ?? name.charAt(0).toUpperCase()}
    </span>
  );
}
