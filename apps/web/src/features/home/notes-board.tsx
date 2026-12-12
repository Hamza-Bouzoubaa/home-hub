import { Button } from "../../components/button";
import { Card } from "../../components/card";
import { Skeleton } from "../../components/skeleton";
import { useMe } from "../household/use-me";
import { useMembers } from "../household/use-members";
import { NoteComposer } from "./note-composer";
import { NoteItem } from "./note-item";
import { useMarkNoteDone, useNotes } from "./use-notes";

/** Short messages between the people at home. Marking one done clears it for everyone. */
export function NotesBoard({ onChooseMe }: { onChooseMe: () => void }) {
  const { data: notes, isPending } = useNotes();
  const { data: members = [] } = useMembers();
  const { me } = useMe();
  const markDone = useMarkNoteDone();
  const others = members.filter((member) => member.id !== me?.id);

  return (
    <Card className="flex flex-col gap-3 p-4">
      <h2 className="font-semibold">📌 Notes</h2>
      {isPending ? (
        <Skeleton className="h-16" />
      ) : notes?.length ? (
        <ul className="flex flex-col gap-2">
          {notes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              author={members.find((member) => member.id === note.authorId)}
              onDone={() => markDone.mutate(note.id)}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-stone-500">No notes yet. Leave one for each other.</p>
      )}

      {me ? (
        <NoteComposer
          authorId={me.id}
          placeholder={
            others.length === 1 ? `Leave a note for ${others[0]?.name}…` : "Leave a note…"
          }
        />
      ) : (
        members.length > 0 && (
          <Button variant="secondary" onClick={onChooseMe}>
            Choose who you are to leave a note
          </Button>
        )
      )}
    </Card>
  );
}
