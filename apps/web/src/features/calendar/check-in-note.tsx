import { useState } from "react";

type CheckInNoteProps = { value: string | null; onSave: (note: string | null) => void };

/** A short note on one occurrence, saved when you leave the field rather than on every key. */
export function CheckInNote({ value, onSave }: CheckInNoteProps) {
  const [text, setText] = useState(value ?? "");

  function save() {
    const note = text.trim() || null;
    if (note !== value) onSave(note);
  }

  return (
    <textarea
      aria-label="Note"
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={save}
      maxLength={280}
      rows={2}
      placeholder="Add a note"
      className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-base outline-none placeholder:text-stone-400 focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/20 sm:text-sm dark:border-stone-700 dark:bg-stone-950"
    />
  );
}
