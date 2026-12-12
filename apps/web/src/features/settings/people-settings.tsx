import { useMe } from "../household/use-me";
import { useMembers } from "../household/use-members";
import { AddPersonForm } from "./add-person-form";
import { PersonRow } from "./person-row";
import { SettingsSection } from "./settings-section";

export function PeopleSettings() {
  const { data: members = [] } = useMembers();
  const { me } = useMe();

  return (
    <SettingsSection
      title="👋 People"
      scope="Everyone"
      description="Avatars sign your notes and show who entered what."
    >
      {members.map((member) => (
        <PersonRow key={member.id} member={member} isMe={member.id === me?.id} />
      ))}
      <AddPersonForm takenColors={members.map((member) => member.color)} />
    </SettingsSection>
  );
}
