import { useQuery } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../../lib/api";

export type CategoryList = InferResponseType<typeof api.budget.categories.$get, 200>;

/** Ready to Assign and every category group with its categories, in display order. */
export function useCategories() {
  return useQuery({
    queryKey: ["budget", "categories"],
    queryFn: () => parseResponse(api.budget.categories.$get()),
  });
}
