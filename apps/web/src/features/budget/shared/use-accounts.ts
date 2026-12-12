import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { type InferRequestType, type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../../lib/api";
import { useBudgetMutation } from "./use-budget-mutation";

export type Account = InferResponseType<typeof api.budget.accounts.$get, 200>[number];
export type AccountType = Account["type"];
type NewAccount = InferRequestType<typeof api.budget.accounts.$post>["json"];
type AccountPatch = InferRequestType<(typeof api.budget.accounts)[":id"]["$patch"]>["json"];

/** Open accounts with their balances; closed ones too when asked. */
export function useAccounts({ includeClosed = false } = {}) {
  return useQuery({
    queryKey: ["budget", "accounts", { includeClosed }],
    queryFn: () =>
      parseResponse(
        api.budget.accounts.$get({ query: { includeClosed: includeClosed ? "true" : "false" } }),
      ),
    // Toggling "Show closed" keeps the list on screen while the other list loads.
    placeholderData: keepPreviousData,
  });
}

export function useCreateAccount() {
  return useBudgetMutation((json: NewAccount) =>
    parseResponse(api.budget.accounts.$post({ json })),
  );
}

export function useUpdateAccount() {
  return useBudgetMutation(({ id, ...json }: AccountPatch & { id: number }) =>
    parseResponse(api.budget.accounts[":id"].$patch({ param: { id: String(id) }, json })),
  );
}

export function useUpdateValue() {
  return useBudgetMutation(({ id, ...json }: { id: number; value: number; date: string }) =>
    parseResponse(api.budget.accounts[":id"].value.$post({ param: { id: String(id) }, json })),
  );
}
