import { type InferRequestType, parseResponse } from "hono/client";
import { api } from "../../../lib/api";
import { useBudgetMutation } from "../shared/use-budget-mutation";

export type TransactionInput = InferRequestType<typeof api.budget.transactions.$post>["json"];

const byId = api.budget.transactions[":id"];

/** Creates a transaction, or replaces it when given an id. */
export function useSaveTransaction() {
  return useBudgetMutation(({ id, json }: { id?: number; json: TransactionInput }) =>
    parseResponse(
      id
        ? byId.$patch({ param: { id: String(id) }, json })
        : api.budget.transactions.$post({ json }),
    ),
  );
}

export function useDeleteTransaction() {
  return useBudgetMutation((id: number) =>
    parseResponse(byId.$delete({ param: { id: String(id) } })),
  );
}

export function useToggleCleared() {
  return useBudgetMutation((id: number) =>
    parseResponse(byId["toggle-cleared"].$post({ param: { id: String(id) } })),
  );
}
