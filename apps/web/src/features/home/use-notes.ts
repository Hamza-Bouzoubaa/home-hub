import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../lib/api";

export type Note = InferResponseType<typeof api.notes.$get, 200>[number];

/** Notes nobody has marked done yet, newest first. */
export function useNotes() {
  return useQuery({
    queryKey: ["notes"],
    queryFn: () => parseResponse(api.notes.$get()),
  });
}

export function usePostNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (json: { authorId: number; body: string }) =>
      parseResponse(api.notes.$post({ json })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notes"] }),
  });
}

export function useMarkNoteDone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      parseResponse(api.notes[":id"].done.$patch({ param: { id: String(id) } })),
    // Also refresh on failure: a 404 means the other person already cleared it.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["notes"] }),
  });
}
