import { useMutation, useQueryClient } from "@tanstack/react-query";

/** A Budget change. Every budget number depends on the others, so it refreshes all of Budget. */
export function useBudgetMutation<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["budget"] }),
  });
}
