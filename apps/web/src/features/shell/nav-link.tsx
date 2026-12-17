import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { IconTile } from "../../components/icon-tile";
import { accentVars, type Color } from "../../lib/accent";

type NavLinkProps = {
  to: LinkProps["to"];
  emoji: ReactNode;
  label: string;
  color: Color;
  /** Only highlight on this exact path, not its children (needed for "/"). */
  exact?: boolean;
};

/** Sidebar item. The active one is tinted with its own colour. */
export function NavLink({ to, emoji, label, color, exact = false }: NavLinkProps) {
  return (
    <Link
      to={to}
      activeOptions={{ exact }}
      style={accentVars(color)}
      className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm font-medium text-stone-600 hover:bg-stone-100 data-[status=active]:bg-(--accent-500)/12 data-[status=active]:text-(--accent-700) dark:text-stone-300 dark:hover:bg-stone-800 dark:data-[status=active]:text-(--accent-200)"
    >
      <IconTile emoji={emoji} color={color} size="sm" />
      {label}
    </Link>
  );
}
