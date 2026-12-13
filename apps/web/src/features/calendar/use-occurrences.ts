import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../lib/api";

export type Occurrence = InferResponseType<typeof api.calendar.occurrences.$get, 200>[number];
export type CalendarEvent = Occurrence["event"];
export type CheckIn = NonNullable<Occurrence["checkIn"]>;

/** Every occurrence in [from, to] ("YYYY-MM-DD"), with its event and check-in. */
export function useOccurrences(from: string, to: string) {
  return useQuery({
    queryKey: ["calendar", "occurrences", from, to],
    queryFn: () => parseResponse(api.calendar.occurrences.$get({ query: { from, to } })),
    // Switching months or weeks keeps the last range on screen until the next arrives.
    placeholderData: keepPreviousData,
  });
}
