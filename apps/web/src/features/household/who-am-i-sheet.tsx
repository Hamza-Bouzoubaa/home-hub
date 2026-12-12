import { Avatar } from "../../components/avatar";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { useMe } from "./use-me";
import { useMembers } from "./use-members";

type WhoAmISheetProps = { open: boolean; onClose: () => void };

/** "Who's on this phone?": picks the person greeted on Home and signing notes on this device. */
export function WhoAmISheet({ open, onClose }: WhoAmISheetProps) {
  const { data: members = [] } = useMembers();
  const { me, setMe } = useMe();

  function choose(choice: number | "guest") {
    setMe(choice);
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} title="Who's on this device?">
      <p className="mb-5 text-sm text-stone-500">
        So Home can greet you and sign your notes. You can change it in Settings.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {members.map((member) => (
          <button
            key={member.id}
            type="button"
            aria-pressed={member.id === me?.id}
            onClick={() => choose(member.id)}
            className="flex flex-col items-center gap-2 rounded-2xl bg-stone-100 px-2 py-5 font-semibold hover:bg-stone-200 aria-pressed:ring-2 aria-pressed:ring-(--accent-500) dark:bg-stone-800 dark:hover:bg-stone-700"
          >
            <Avatar name={member.name} color={member.color} size="lg" />
            {member.name}
          </button>
        ))}
      </div>
      <Button variant="ghost" onClick={() => choose("guest")} className="mt-3 w-full">
        Just visiting
      </Button>
    </Sheet>
  );
}
