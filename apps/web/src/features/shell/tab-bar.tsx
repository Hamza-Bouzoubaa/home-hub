import { tools } from "../../tools";
import { useHousehold } from "../household/use-household";
import { TabBarItem } from "./tab-bar-item";

/** Bottom navigation on phones (below 768px). */
export function TabBar() {
  const { data: household } = useHousehold();
  const homeColor = household?.accent ?? "teal";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-stone-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-stone-800 dark:bg-stone-900/90">
      <TabBarItem to="/" emoji="🏡" label="Home" color={homeColor} exact />
      {tools.map((tool) => (
        <TabBarItem
          key={tool.id}
          to={tool.to}
          emoji={tool.emoji}
          label={tool.name}
          color={tool.accent}
        />
      ))}
      <TabBarItem to="/settings" emoji="⚙️" label="Settings" color={homeColor} />
    </nav>
  );
}
