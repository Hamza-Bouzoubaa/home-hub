const sizes = { sm: "size-3.5 text-[9px]", md: "size-4 text-[10px]" };

/** The round ✓ of a done occurrence, in the colour of the surrounding `accentVars`. */
export function CheckInBadge({ size = "md" }: { size?: keyof typeof sizes }) {
  return (
    <span
      role="img"
      aria-label="Done"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-(--accent-500) leading-none font-extrabold text-white ${sizes[size]}`}
    >
      ✓
    </span>
  );
}
