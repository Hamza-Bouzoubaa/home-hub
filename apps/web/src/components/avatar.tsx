import type { Color } from "../lib/accent";

const sizes = { sm: "size-6 text-xs", md: "size-8 text-sm", lg: "size-12 text-lg" };

type AvatarProps = { name: string; color: Color; size?: keyof typeof sizes };

/** The person's initial on their colour. */
export function Avatar({ name, color, size = "md" }: AvatarProps) {
  return (
    <span
      title={name}
      style={{ backgroundColor: `var(--color-${color}-500)` }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white dark:ring-stone-900 ${sizes[size]}`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
