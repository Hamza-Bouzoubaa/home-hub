import { useState } from "react";
import { Button } from "../../../components/button";
import { Sheet } from "../../../components/sheet";
import { TextInput } from "../../../components/text-input";
import { errorMessage } from "../../../lib/error-message";
import type { PlanGroup } from "./use-plan-month";
import { useSaveGroup } from "./use-save-group";

type GroupSheetProps = { group?: PlanGroup; onClose: () => void };

/** Rename a category group, or add one. */
export function GroupSheet({ group, onClose }: GroupSheetProps) {
  const [name, setName] = useState(group?.name ?? "");
  const save = useSaveGroup();

  return (
    <Sheet open onClose={onClose} title={group ? "Rename group" : "New group"}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ id: group?.id, name }, { onSuccess: onClose });
        }}
        className="flex flex-col gap-4"
      >
        <TextInput
          aria-label="Group name"
          placeholder="Group name"
          required
          maxLength={60}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        {save.isError && (
          <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(save.error)}</p>
        )}
        <Button type="submit" disabled={save.isPending}>
          {group ? "Save" : "Add group"}
        </Button>
      </form>
    </Sheet>
  );
}
