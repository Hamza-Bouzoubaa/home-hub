import type { ComponentProps } from "react";
import { Avatar } from "./avatar";

type AvatarStackProps = {
  people: { name: string; color: ComponentProps<typeof Avatar>["color"] }[];
  size?: ComponentProps<typeof Avatar>["size"];
};

/** Overlapping avatars, e.g. both owners of a joint account. */
export function AvatarStack({ people, size }: AvatarStackProps) {
  return (
    <span className="flex -space-x-2">
      {people.map((person) => (
        <Avatar key={person.name} name={person.name} color={person.color} size={size} />
      ))}
    </span>
  );
}
