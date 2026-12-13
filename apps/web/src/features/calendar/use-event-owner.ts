import { type Color, householdColor } from "../../lib/accent";
import { useMembers } from "../household/use-members";

/**
 * Who an event belongs to and the colour it wears: its owner's colour,
 * or the calendar's own (sky) for household events.
 */
export function useEventOwner(ownerId: number | null): {
  owner: { name: string; color: Color } | undefined;
  color: Color;
} {
  const { data: members = [] } = useMembers();
  const owner = members.find((member) => member.id === ownerId);
  return { owner, color: owner?.color ?? householdColor };
}
