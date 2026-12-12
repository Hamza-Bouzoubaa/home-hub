import { useQuery } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../../lib/api";

export type Payee = InferResponseType<typeof api.budget.payees.$get, 200>[number];

/** Every payee, most used first. */
export function usePayees() {
  return useQuery({
    queryKey: ["budget", "payees"],
    queryFn: () => parseResponse(api.budget.payees.$get()),
  });
}
