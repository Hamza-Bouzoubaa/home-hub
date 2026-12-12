import { Link } from "@tanstack/react-router";
import { AvatarStack } from "../../components/avatar-stack";
import { accentVars } from "../../lib/accent";
import { tools } from "../../tools";
import { useHousehold } from "../household/use-household";
import { useMembers } from "../household/use-members";
import { HealthIndicator } from "../system/health-indicator";
import { NavLink } from "./nav-link";

/** Navigation from 768px up. */
export function Sidebar() {
  const { data: household } = useHousehold();
  const { data: members = [] } = useMembers();
  const homeColor = household?.accent ?? "teal";

  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-stone-200 p-4 md:flex dark:border-stone-800">
      <p className="mb-6 truncate px-2 text-lg font-semibold tracking-tight">
        {household?.name ?? "Home Hub"}
      </p>
      <nav className="flex flex-col gap-1">
        <NavLink to="/" emoji="🏡" label="Home" color={homeColor} exact />
        <p className="mt-4 mb-1 px-2 text-xs font-medium tracking-wide text-stone-400 uppercase">
          Tools
        </p>
        {tools.map((tool) => (
          <NavLink
            key={tool.id}
            to={tool.to}
            emoji={tool.emoji}
            label={tool.name}
            color={tool.accent}
          />
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-2 border-t border-stone-200 px-2 pt-3 dark:border-stone-800">
        <AvatarStack people={members} size="sm" />
        <Link
          to="/settings"
          style={accentVars(homeColor)}
          className="flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm text-stone-500 hover:bg-stone-100 data-[status=active]:bg-(--accent-500)/12 data-[status=active]:font-medium data-[status=active]:text-(--accent-700) dark:hover:bg-stone-800 dark:data-[status=active]:text-(--accent-200)"
        >
          ⚙️ Settings
        </Link>
        <span className="ml-auto">
          <HealthIndicator />
        </span>
      </div>
    </aside>
  );
}
