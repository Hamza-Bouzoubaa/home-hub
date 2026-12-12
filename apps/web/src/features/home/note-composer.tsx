import { type FormEvent, useState } from "react";
import { TextInput } from "../../components/text-input";
import { errorMessage } from "../../lib/error-message";
import { usePostNote } from "./use-notes";

type NoteComposerProps = { authorId: number; placeholder: string };

export function NoteComposer({ authorId, placeholder }: NoteComposerProps) {
  const [body, setBody] = useState("");
  const postNote = usePostNote();

  function submit(event: FormEvent) {
    event.preventDefault();
    postNote.mutate({ authorId, body }, { onSuccess: () => setBody("") });
  }

  return (
    <form onSubmit={submit}>
      <div className="flex gap-2">
        <TextInput
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={placeholder}
          aria-label="New note"
          maxLength={280}
          className="flex-1"
        />
        <button
          type="submit"
          aria-label="Post note"
          disabled={!body.trim() || postNote.isPending}
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--accent-600) text-lg text-white hover:bg-(--accent-700) disabled:opacity-50"
        >
          →
        </button>
      </div>
      {postNote.isError && (
        <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">
          {errorMessage(postNote.error)}
        </p>
      )}
    </form>
  );
}
