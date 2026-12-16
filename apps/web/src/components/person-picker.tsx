import { useMembers } from "../features/household/use-members";
import { accentVars, householdColor } from "../lib/accent";
import { Avatar } from "./avatar";

type PersonPickerProps = {
  /** A member id, or null for "everyone" (budget calls it Joint, the calendar Everyone). */
  value: number | null;
  onChange: (memberId: number | null) => void;
  everyoneLabel: string;
};

const option =
  "flex h-11 items-center gap-2 rounded-full py-1 pr-4 pl-1 text-sm font-medium ring-1 ring-stone-200 aria-pressed:bg-(--accent-500)/12 aria-pressed:ring-2 aria-pressed:ring-(--accent-500) dark:ring-stone-700";

/** "Whose is it?": one avatar button per person in their colour, plus one for the household. */
export function PersonPicker({ value, onChange, everyoneLabel }: PersonPickerProps) {
  const { data: members = [] } = useMembers();

  return (
    <fieldset className="flex flex-wrap gap-2" aria-label="Whose is it?">
      {members.map((member) => (
        <button
          key={member.id}
          type="button"
          aria-pressed={value === member.id}
          onClick={() => onChange(member.id)}
          style={accentVars(member.color)}
          className={option}
        >
          <Avatar name={member.name} color={member.color} size="sm" />
          {member.name}
        </button>
      ))}
      <button
        type="button"
        aria-pressed={value === null}
        onClick={() => onChange(null)}
        style={accentVars(householdColor)}
        className={option}
      >
        <span className="flex size-6 items-center justify-center rounded-full bg-stone-100 text-sm dark:bg-stone-800">
          🏡
        </span>
        {everyoneLabel}
      </button>
    </fieldset>
  );
}
