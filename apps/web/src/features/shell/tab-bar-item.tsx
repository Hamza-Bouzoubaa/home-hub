import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { accentVars, type Color } from "../../lib/accent";

type TabBarItemProps = {
  to: LinkProps["to"];
  emoji: ReactNode;
  label: string;
  color: Color;
  exact?: boolean;
};

/** Phone tab: icon over a label; the active one sits on a tinted pill. */
export function TabBarItem({ to, emoji, label, color, exact = false }: TabBarItemProps) {
  return (
    <Link
      to={to}
      activeOptions={{ exact }}
      style={accentVars(color)}
      className="group flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-stone-500 data-[status=active]:text-(--accent-700) dark:data-[status=active]:text-(--accent-200)"
    >
      <span className="flex h-8 w-14 items-center justify-center rounded-full text-xl group-data-[status=active]:bg-(--accent-500)/15">
        {emoji}
      </span>
      {label}
    </Link>
  );
}
