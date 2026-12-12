import { type InferRequestType, parseResponse } from "hono/client";
import { api } from "../../../lib/api";
import { useBudgetMutation } from "../shared/use-budget-mutation";

export type CategoryChanges = InferRequestType<
  (typeof api.budget.categories)[":id"]["$patch"]
>["json"];

export function useAddCategory() {
  return useBudgetMutation((json: { groupId: number; name: string; emoji: string | null }) =>
    parseResponse(api.budget.categories.$post({ json })),
  );
}

export function useUpdateCategory() {
  return useBudgetMutation(({ id, ...json }: CategoryChanges & { id: number }) =>
    parseResponse(api.budget.categories[":id"].$patch({ param: { id: String(id) }, json })),
  );
}
