import { type FormEvent, useState } from "react";
import { Button } from "../../components/button";
import { TextInput } from "../../components/text-input";
import type { Color, PersonColor } from "../../lib/accent";
import { errorMessage } from "../../lib/error-message";
import { useAddMember } from "../household/use-members";

// Blue and pink first, as in the design; they stand apart from the teal Home and emerald Budget.
const newPersonColors: PersonColor[] = ["blue", "pink", "amber", "violet", "orange", "indigo"];

export function AddPersonForm({ takenColors }: { takenColors: Color[] }) {
  const [name, setName] = useState("");
  const add = useAddMember();

  function submit(event: FormEvent) {
    event.preventDefault();
    const color = newPersonColors.find((c) => !takenColors.includes(c)) ?? "blue";
    add.mutate({ name: name.trim(), color }, { onSuccess: () => setName("") });
  }

  return (
    <form onSubmit={submit} className="py-3">
      <div className="flex gap-2">
        <TextInput
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          aria-label="New person's name"
          maxLength={40}
          className="flex-1"
        />
        <Button type="submit" disabled={!name.trim() || add.isPending}>
          + Add person
        </Button>
      </div>
      {add.isError && (
        <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{errorMessage(add.error)}</p>
      )}
    </form>
  );
}
