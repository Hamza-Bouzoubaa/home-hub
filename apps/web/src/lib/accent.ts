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

/** The colour of things that belong to the whole household, like shared calendar events. */
export const householdColor = "sky" satisfies Color;

/** A colour a person can wear: the household's colour is kept for shared things. */
export type PersonColor = Exclude<Color, typeof householdColor>;

export const personColors = colors.filter(
  (color): color is PersonColor => color !== householdColor,
);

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
