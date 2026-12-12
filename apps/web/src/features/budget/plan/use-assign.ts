import { parseResponse } from "hono/client";
import { api } from "../../../lib/api";
import { useBudgetMutation } from "../shared/use-budget-mutation";

/** Sets what a category is given in `month`. */
export function useAssign(month: string) {
  return useBudgetMutation(({ categoryId, amount }: { categoryId: number; amount: number }) =>
    parseResponse(
      api.budget.assignments[":month"][":categoryId"].$put({
        param: { month, categoryId: String(categoryId) },
        json: { amount },
      }),
    ),
  );
}
