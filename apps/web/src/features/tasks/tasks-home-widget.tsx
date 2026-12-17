import { Skeleton } from "../../components/skeleton";
import { todayIso } from "../../lib/dates";
import { useTasks } from "./use-tasks";

export function TasksHomeWidget() {
  const { data, isPending, isError } = useTasks();
  if (isPending) return <Skeleton className="h-16" />;
  if (isError) return <p className="text-sm text-stone-500">Couldn't load tasks.</p>;

  const open = data.filter((task) => task.status !== "done");
  const today = todayIso();
  const overdue = open.filter((task) => task.dueOn && task.dueOn < today).length;
  return (
    <div className="text-sm">
      <p className="font-semibold">
        {open.length ? `${open.length} open` : data.length ? "All done" : "No tasks yet"}
        {overdue > 0 && (
          <span className="text-rose-600 dark:text-rose-400"> · {overdue} overdue</span>
        )}
      </p>
      <p className="mt-1 truncate text-stone-500">
        {open[0] ? `Next: ${open[0].title}` : "Open the board to add a task."}
      </p>
    </div>
  );
}
