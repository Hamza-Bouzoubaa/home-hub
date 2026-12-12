import { Avatar } from "../../components/avatar";
import { accentVars } from "../../lib/accent";
import type { Member } from "../household/use-members";
import type { Note } from "./use-notes";

const relative = new Intl.RelativeTimeFormat("en-CA", { numeric: "auto" });

/** "just now", "5 minutes ago", "2 hours ago", "yesterday", "3 days ago". */
function timeAgo(iso: string) {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60_000);
  if (minutes > -1) return "just now";
  if (minutes > -60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relative.format(hours, "hour");
  return relative.format(Math.round(hours / 24), "day");
}

type NoteItemProps = { note: Note; author: Member | undefined; onDone: () => void };

/** One note, tinted with its author's colour. */
export function NoteItem({ note, author, onDone }: NoteItemProps) {
  return (
    <li
      style={accentVars(author?.color ?? "teal")}
      className="flex items-start gap-3 rounded-2xl border border-(--accent-100) bg-(--accent-50) py-2.5 pr-1 pl-3 text-sm dark:border-(--accent-500)/20 dark:bg-(--accent-500)/10"
    >
      {author && <Avatar name={author.name} color={author.color} size="sm" />}
      <div className="min-w-0 flex-1 py-0.5">
        <p className="break-words">{note.body}</p>
        <p className="mt-0.5 text-xs text-stone-500">
          {author?.name} · {timeAgo(note.createdAt)}
        </p>
      </div>
      <button
        type="button"
        onClick={onDone}
        aria-label="Mark done"
        title="Mark done"
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-stone-400 hover:bg-(--accent-100) hover:text-(--accent-700) dark:hover:bg-(--accent-500)/20 dark:hover:text-(--accent-200)"
      >
        ✓
      </button>
    </li>
  );
}
