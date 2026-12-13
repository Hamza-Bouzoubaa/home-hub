import { householdColor } from "../../lib/accent";
import { useMembers } from "../household/use-members";

/** "● Alex ● Sam ● Everyone": which colour is whose. */
export function PeopleLegend() {
  const { data: members = [] } = useMembers();
  const entries = [...members, { id: 0, name: "Everyone", color: householdColor }];

  return (
    <ul className="flex items-center gap-3 text-xs text-stone-500">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-center gap-1.5">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: `var(--color-${entry.color}-500)` }}
          />
          {entry.name}
        </li>
      ))}
    </ul>
  );
}
