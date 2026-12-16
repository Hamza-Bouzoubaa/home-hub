import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import type { PersonColor } from "../../lib/accent";
import { api } from "../../lib/api";

export type Member = InferResponseType<typeof api.members.$get, 200>[number];

/** The people in the household, oldest first. */
export function useMembers() {
  return useQuery({
    queryKey: ["members"],
    queryFn: () => parseResponse(api.members.$get()),
  });
}

export function useAddMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (json: { name: string; color: PersonColor }) =>
      parseResponse(api.members.$post({ json })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members"] }),
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...json }: { id: number; name?: string; color?: PersonColor }) =>
      parseResponse(api.members[":id"].$patch({ param: { id: String(id) }, json })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members"] }),
  });
}
