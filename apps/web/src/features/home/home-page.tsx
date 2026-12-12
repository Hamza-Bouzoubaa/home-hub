import { useState } from "react";
import { tools } from "../../tools";
import { useHousehold } from "../household/use-household";
import { useMe } from "../household/use-me";
import { useMembers } from "../household/use-members";
import { WhoAmISheet } from "../household/who-am-i-sheet";
import { CoverHero } from "./cover-hero";
import { FirstRunCard } from "./first-run-card";
import { NotesBoard } from "./notes-board";
import { ToolWidget } from "./tool-widget";

export function HomePage() {
  const { data: household } = useHousehold();
  const { data: members } = useMembers();
  const { me, asked } = useMe();
  // undefined until someone opens or closes it: then it asks by itself, once per device.
  const [whoOpen, setWhoOpen] = useState<boolean>();
  const firstRun = household && members && (!household.name || members.length === 0);

  return (
    <div className="mx-auto max-w-6xl">
      <CoverHero household={household} members={members ?? []} me={me} />
      <div className="mt-4 grid gap-4 md:mt-5 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {firstRun && (
            <div className="sm:col-span-2">
              <FirstRunCard
                named={Boolean(household.name)}
                hasPeople={members.length > 0}
                hasCover={Boolean(household.coverImage)}
              />
            </div>
          )}
          {tools.map((tool) => (
            <ToolWidget key={tool.id} tool={tool} />
          ))}
        </div>
        <NotesBoard onChooseMe={() => setWhoOpen(true)} />
      </div>
      <WhoAmISheet
        open={whoOpen ?? (!asked && Boolean(members?.length))}
        onClose={() => setWhoOpen(false)}
      />
    </div>
  );
}
