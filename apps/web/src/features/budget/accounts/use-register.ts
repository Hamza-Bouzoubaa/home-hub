import { useQuery } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../../lib/api";

const accountTransactions = api.budget.accounts[":id"].transactions;

export type RegisterTransaction = InferResponseType<typeof accountTransactions.$get, 200>[number];

/** An account's transactions, newest first, with running balances. */
export function useRegister(accountId: number) {
  return useQuery({
    queryKey: ["budget", "register", accountId],
    queryFn: () => parseResponse(accountTransactions.$get({ param: { id: String(accountId) } })),
  });
}
