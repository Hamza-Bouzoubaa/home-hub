import { parseResponse } from "hono/client";
import { api } from "../../../lib/api";
import { useBudgetMutation } from "../shared/use-budget-mutation";

/** Adds a category group, or renames one when `id` is given. */
export function useSaveGroup() {
  return useBudgetMutation(({ id, name }: { id?: number; name: string }) =>
    parseResponse(
      id
        ? api.budget["category-groups"][":id"].$patch({ param: { id: String(id) }, json: { name } })
        : api.budget["category-groups"].$post({ json: { name } }),
    ),
  );
}
