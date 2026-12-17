import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type InferRequestType, parseResponse } from "hono/client";
import { api } from "../../lib/api";
import { todayIso } from "../../lib/dates";

export type EventInput = InferRequestType<typeof api.calendar.events.$post>["json"];
export type CheckInInput = InferRequestType<
  (typeof api.calendar.events)[":id"]["check-ins"][":date"]["$put"]
>["json"];

const byId = api.calendar.events[":id"];

/** Mutations refresh every calendar query: occurrences and history depend on each other. */
function useCalendarMutation<Input, Output>(
  mutationFn: (input: Input) => Promise<Output>,
  scope?: { id: string },
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    scope,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["calendar"] }),
  });
}

/** Creates an event, or replaces it completely when given an id. */
export function useSaveEvent() {
  return useCalendarMutation(({ id, json }: { id?: number; json: EventInput }) =>
    parseResponse(
      id ? byId.$patch({ param: { id: String(id) }, json }) : api.calendar.events.$post({ json }),
    ),
  );
}

export function useDeleteEvent() {
  return useCalendarMutation((id: number) =>
    parseResponse(byId.$delete({ param: { id: String(id) } })),
  );
}

/**
 * Saves what happened on one occurrence; all fields empty clears it.
 * Saves run one at a time, in order, so quick taps can't land out of order.
 */
export function useSaveCheckIn() {
  return useCalendarMutation(
    ({ eventId, date, json }: { eventId: number; date: string; json: CheckInInput }) =>
      parseResponse(
        byId["check-ins"][":date"].$put({
          param: { id: String(eventId), date },
          query: { today: todayIso() },
          json,
        }),
      ),
    { id: "check-in" },
  );
}
