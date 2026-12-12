import { AvatarStack } from "../../../components/avatar-stack";
import { useMembers } from "../../household/use-members";
import type { Account } from "./use-accounts";

/** The owner's avatar; a joint account shows everyone. */
export function AccountOwners({ owner }: { owner: Account["owner"] }) {
  const { data: members = [] } = useMembers();
  return <AvatarStack people={owner ? [owner] : members} size="sm" />;
}
