import { Avatar } from "../../components/avatar";
import { SwatchPicker } from "../../components/swatch-picker";
import { personColors } from "../../lib/accent";
import { errorMessage } from "../../lib/error-message";
import { type Member, useUpdateMember } from "../household/use-members";
import { NameInput } from "./name-input";

type PersonRowProps = { member: Member; isMe: boolean };

/** One person: rename in place and pick their colour. */
export function PersonRow({ member, isMe }: PersonRowProps) {
  const update = useUpdateMember();

  return (
    <div className="flex flex-col gap-2 py-3">
      <div className="flex items-center gap-3">
        <Avatar name={member.name} color={member.color} size="lg" />
        <NameInput
          value={member.name}
          onSave={(name) => update.mutate({ id: member.id, name })}
          label={`${member.name}'s name`}
          className="flex-1"
        />
        {isMe && <span className="text-sm text-stone-500">You</span>}
      </div>
      <SwatchPicker
        colors={personColors}
        value={member.color}
        onChange={(color) => update.mutate({ id: member.id, color })}
        label={`${member.name}'s colour`}
        size="sm"
      />
      {update.isError && (
        <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(update.error)}</p>
      )}
    </div>
  );
}
