import { parseResponse } from "hono/client";
import { api } from "../../../lib/api";
import { useBudgetMutation } from "../shared/use-budget-mutation";
import type { MoveEnd } from "./move-options";

type Move = { month: string; from: MoveEnd; to: MoveEnd; amount: number };

/** Moves money between two categories (or Ready to Assign) within a month. */
export function useMoveMoney() {
  return useBudgetMutation((json: Move) =>
    parseResponse(api.budget.assignments.move.$post({ json })),
  );
}
