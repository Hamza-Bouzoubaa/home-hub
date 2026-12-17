import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";
import { api } from "../../lib/api";

export type Task = InferResponseType<typeof api.tasks.$get, 200>[number];
export type TaskStatus = Task["status"];
export type TaskInput = Pick<
  Task,
  "title" | "description" | "assigneeId" | "startsOn" | "dueOn" | "status"
>;

export const statuses = ["not_started", "in_progress", "done"] as const;
export const statusLabels: Record<TaskStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  done: "Done",
};

const queryKey = ["tasks"];
const byId = api.tasks[":id"];

export function useTasks() {
  return useQuery({
    queryKey,
    queryFn: () => parseResponse(api.tasks.$get()),
    // A shared board can change while it's open on another device.
    refetchInterval: 30_000,
  });
}

function useTaskMutation<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
}

export function useSaveTask() {
  return useTaskMutation(({ id, json }: { id?: number; json: TaskInput }) =>
    parseResponse(
      id ? byId.$patch({ param: { id: String(id) }, json }) : api.tasks.$post({ json }),
    ),
  );
}

/** A move must not overwrite edits someone else just made to the task. */
export function useMoveTask() {
  const client = useQueryClient();
  const moveKey = ["tasks", "move"];
  function setStatus(id: number, status: TaskStatus) {
    client.setQueryData<Task[]>(queryKey, (tasks) =>
      tasks?.map((task) => (task.id === id ? { ...task, status } : task)),
    );
  }

  return useMutation({
    mutationKey: moveKey,
    mutationFn: ({ id, status }: Pick<Task, "id" | "status">) =>
      parseResponse(byId.$patch({ param: { id: String(id) }, json: { status } })),
    onMutate: async ({ id, status }) => {
      await client.cancelQueries({ queryKey });
      const previous = client.getQueryData<Task[]>(queryKey)?.find((task) => task.id === id);
      setStatus(id, status);
      return previous?.status;
    },
    onError: (_error, { id }, previous) => {
      // Roll back this card only. Another move may already be in flight.
      if (previous) setStatus(id, previous);
    },
    onSettled: () => {
      if (client.isMutating({ mutationKey: moveKey }) === 1)
        return client.invalidateQueries({ queryKey });
    },
  });
}

export function useDeleteTask() {
  return useTaskMutation((id: number) =>
    parseResponse(byId.$delete({ param: { id: String(id) } })),
  );
}
