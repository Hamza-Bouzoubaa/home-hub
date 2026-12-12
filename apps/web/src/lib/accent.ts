import type { Color } from "@home-hub/api";
import type { CSSProperties } from "react";

export type { Color };

/** Every colour people and the household can pick (same order as the API's palette). */
export const colors: Color[] = [
  "teal",
  "emerald",
  "sky",
  "blue",
  "indigo",
  "violet",
  "pink",
  "rose",
  "orange",
  "amber",
];

const shades = [50, 100, 200, 500, 600, 700] as const;

/**
 * CSS variables --accent-50 … --accent-700 pointing at a Tailwind palette colour.
 * Set them on a container, then style children with classes like `bg-(--accent-500)`.
 */
export function accentVars(color: Color): CSSProperties {
  return Object.fromEntries(
    shades.map((shade) => [`--accent-${shade}`, `var(--color-${color}-${shade})`]),
  );
}
