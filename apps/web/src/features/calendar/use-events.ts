import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type InferRequestType, type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../lib/api";

export type CalendarEvent = InferResponseType<typeof api.calendar.events.$get, 200>[number];
export type EventInput = InferRequestType<typeof api.calendar.events.$post>["json"];

/** Every event rule in the household. */
export function useEvents() {
  return useQuery({
    queryKey: ["calendar", "events"],
    queryFn: () => parseResponse(api.calendar.events.$get()),
  });
}

const byId = api.calendar.events[":id"];

/** Creates an event rule, or replaces it completely when given an id. */
export function useSaveEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, json }: { id?: number; json: EventInput }) =>
      parseResponse(
        id ? byId.$patch({ param: { id: String(id) }, json }) : api.calendar.events.$post({ json }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["calendar"] }),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => parseResponse(byId.$delete({ param: { id: String(id) } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["calendar"] }),
  });
}
