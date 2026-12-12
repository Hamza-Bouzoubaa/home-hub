import { Link } from "@tanstack/react-router";
import { Card } from "../../components/card";
import { IconTile } from "../../components/icon-tile";
import type { Tool } from "../../tools";

/**
 * A tool's card on Home: its live summary (HomeWidget), else its description.
 * The whole card opens the tool; links or buttons inside a HomeWidget need `relative` to sit
 * above that card-wide link.
 */
export function ToolWidget({ tool }: { tool: Tool }) {
  const { HomeWidget } = tool;
  return (
    <Card className="relative flex flex-col gap-3 p-4 transition hover:ring-stone-900/15 dark:hover:ring-white/20">
      <Link
        to={tool.to}
        className="flex items-center gap-3 font-semibold after:absolute after:inset-0 after:rounded-2xl"
      >
        <IconTile emoji={tool.emoji} color={tool.accent} size="sm" />
        {tool.name}
        <span aria-hidden className="ml-auto text-lg text-stone-400">
          ›
        </span>
      </Link>
      {HomeWidget ? <HomeWidget /> : <p className="text-sm text-stone-500">{tool.description}</p>}
    </Card>
  );
}
