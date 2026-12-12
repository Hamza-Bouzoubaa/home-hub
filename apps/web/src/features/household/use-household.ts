import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type InferRequestType, type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../lib/api";

export type Household = InferResponseType<typeof api.household.$get, 200>;

/** Household settings: name, cover photo, accent colour. */
export function useHousehold() {
  return useQuery({
    queryKey: ["household"],
    queryFn: () => parseResponse(api.household.$get()),
  });
}

/** Every household change answers with the whole row, so the cache is replaced, not refetched. */
function useHouseholdMutation<Input>(mutationFn: (input: Input) => Promise<Household>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (household) => queryClient.setQueryData(["household"], household),
  });
}

export function useUpdateHousehold() {
  return useHouseholdMutation((json: InferRequestType<typeof api.household.$patch>["json"]) =>
    parseResponse(api.household.$patch({ json })),
  );
}

export function useUploadCover() {
  return useHouseholdMutation((file: File) =>
    parseResponse(api.household.cover.$post({ form: { file } })),
  );
}

export function useRemoveCover() {
  return useHouseholdMutation(() => parseResponse(api.household.cover.$delete()));
}
