import { useQuery } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../lib/api";
import { todayIso } from "../../lib/dates";

const history = api.calendar.events[":id"].history;

export type EventHistory = InferResponseType<typeof history.$get, 200>;

/** An event's streak, last-30-days count and recent check-ins. */
export function useHistory(eventId: number) {
  const today = todayIso();
  return useQuery({
    queryKey: ["calendar", "history", eventId, today],
    queryFn: () =>
      parseResponse(history.$get({ param: { id: String(eventId) }, query: { today } })),
  });
}
