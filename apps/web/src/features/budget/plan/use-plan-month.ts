import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../../lib/api";

export type PlanMonth = InferResponseType<(typeof api.budget.months)[":month"]["$get"], 200>;
export type PlanGroup = PlanMonth["groups"][number];
export type PlanCategory = PlanGroup["categories"][number];

/** Every number of a budget month ("YYYY-MM"): Ready to Assign, and each category's money. */
export function usePlanMonth(month: string) {
  return useQuery({
    queryKey: ["budget", "month", month],
    queryFn: () => parseResponse(api.budget.months[":month"].$get({ param: { month } })),
    // Switching months keeps the last one on screen until the next arrives: no blank flash.
    placeholderData: keepPreviousData,
  });
}
