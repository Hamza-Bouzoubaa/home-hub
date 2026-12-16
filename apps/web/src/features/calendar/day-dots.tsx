import { householdColor } from "../../lib/accent";
import { useMembers } from "../household/use-members";
import type { Occurrence } from "./use-occurrences";

/** One dot per person with something that day (household last), at most three. */
export function DayDots({ occurrences }: { occurrences: Occurrence[] }) {
  const { data: members = [] } = useMembers();
  const owners = new Set(occurrences.map(({ event }) => event.ownerId));
  const dots = members
    .filter((member) => owners.has(member.id))
    .map(({ id, color }) => ({ id, color }));
  // Household events, and those of someone no longer here, wear the household's colour.
  if (occurrences.some(({ event }) => !members.some((member) => member.id === event.ownerId))) {
    dots.push({ id: 0, color: householdColor });
  }

  return (
    <span className="flex h-1.5 gap-0.75">
      {dots.slice(0, 3).map((dot) => (
        <span
          key={dot.id}
          className="size-1.5 rounded-full"
          style={{ backgroundColor: `var(--color-${dot.color}-500)` }}
        />
      ))}
    </span>
  );
}
