import type { Color } from "../lib/accent";

const sizes = { sm: "size-8 text-base rounded-lg", md: "size-10 text-xl rounded-xl" };

type IconTileProps = { emoji: string; color: Color; size?: keyof typeof sizes };

/** An emoji on a soft tint of a colour: tool icons, category icons. */
export function IconTile({ emoji, color, size = "md" }: IconTileProps) {
  return (
    <span
      aria-hidden
      style={{
        backgroundColor: `color-mix(in oklab, var(--color-${color}-500) 15%, transparent)`,
      }}
      className={`inline-flex shrink-0 items-center justify-center ${sizes[size]}`}
    >
      {emoji}
    </span>
  );
}
