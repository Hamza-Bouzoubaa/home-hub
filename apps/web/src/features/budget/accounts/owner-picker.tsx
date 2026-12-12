import { SegmentedControl } from "../../../components/segmented-control";
import { useMembers } from "../../household/use-members";

type OwnerPickerProps = { value: number | null; onChange: (ownerId: number | null) => void };

/** "Whose is it?": one person, or Joint (null). */
export function OwnerPicker({ value, onChange }: OwnerPickerProps) {
  const { data: members = [] } = useMembers();
  const options = [
    ...members.map((member) => ({ value: String(member.id), label: member.name })),
    { value: "joint", label: "Joint" },
  ];

  return (
    <SegmentedControl
      options={options}
      value={value === null ? "joint" : String(value)}
      onChange={(picked) => onChange(picked === "joint" ? null : Number(picked))}
    />
  );
}
