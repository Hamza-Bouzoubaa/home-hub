import { Avatar } from "../../components/avatar";
import { householdColor } from "../../lib/accent";
import { useEventOwner } from "./use-event-owner";

const houseSizes = { sm: "size-6 text-xs", md: "size-8 text-sm" };

type OwnerAvatarProps = { ownerId: number | null; size?: "sm" | "md" };

/** Whose event it is: the owner's initial, or 🏡 for the whole household. */
export function OwnerAvatar({ ownerId, size = "sm" }: OwnerAvatarProps) {
  const { owner } = useEventOwner(ownerId);
  if (owner) return <Avatar name={owner.name} color={owner.color} size={size} />;
  return (
    <span
      title="Everyone"
      style={{
        backgroundColor: `color-mix(in oklab, var(--color-${householdColor}-500) 18%, transparent)`,
      }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${houseSizes[size]}`}
    >
      🏡
    </span>
  );
}
