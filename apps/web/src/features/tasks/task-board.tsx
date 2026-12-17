import { useState } from "react";
import { errorMessage } from "../../lib/error-message";
import type { Member } from "../household/use-members";
import { TaskCard } from "./task-card";
import { statuses, statusLabels, type Task, type TaskStatus, useMoveTask } from "./use-tasks";

const markers = {
  not_started: "border-2 border-stone-400",
  in_progress:
    "border-2 border-amber-500 bg-linear-to-r from-amber-500 from-50% to-transparent to-50%",
  done: "bg-emerald-600 text-white",
};

type BoardProps = {
  tasks: Task[];
  members: Member[];
  onAdd: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
};

export function TaskBoard({ tasks, members, onAdd, onEdit }: BoardProps) {
  const move = useMoveTask();
  const [dragged, setDragged] = useState<Task>();
  const [target, setTarget] = useState<TaskStatus>();
  const columns: Record<TaskStatus, Task[]> = { not_started: [], in_progress: [], done: [] };
  for (const task of tasks) columns[task.status].push(task);
  const people = new Map(members.map((member) => [member.id, member]));

  function changeStatus(task: Task, status: TaskStatus) {
    if (status !== task.status) move.mutate({ id: task.id, status });
  }

  function endDrag() {
    setDragged(undefined);
    setTarget(undefined);
  }

  return (
    <>
      {move.error && (
        <p role="alert" className="mb-4 text-sm text-rose-600 dark:text-rose-400">
          {errorMessage(move.error)}
        </p>
      )}
      <p role="status" className="sr-only">
        {move.isSuccess && `Moved to ${statusLabels[move.variables.status]}`}
      </p>
      <div className="grid flex-1 gap-4 lg:grid-cols-3">
        {statuses.map((status) => (
          <section
            key={status}
            aria-label={statusLabels[status]}
            className={`min-w-0 rounded-2xl px-2.5 pt-1 pb-3 motion-safe:transition-colors ${target === status ? "bg-indigo-100 ring-2 ring-indigo-400 dark:bg-indigo-950/70" : "bg-stone-200/60 dark:bg-white/4"}`}
            onDragOver={(event) => {
              if (!dragged) return;
              event.preventDefault();
              setTarget(status !== dragged.status ? status : undefined);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                setTarget(undefined);
            }}
            onDrop={(event) => {
              if (!dragged) return;
              event.preventDefault();
              changeStatus(dragged, status);
              endDrag();
            }}
          >
            <header className="mb-1 flex items-center gap-2 pl-1">
              <span
                aria-hidden
                className={`grid size-4 place-items-center rounded-full text-xs font-bold ${markers[status]}`}
              >
                {status === "done" && (
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path
                      d="m2.5 6 2.3 2.4 4.7-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              <h2 className="text-sm font-semibold">{statusLabels[status]}</h2>
              <span className="min-w-5 rounded-md bg-black/5 px-1 text-center text-xs leading-5 tabular-nums text-stone-600 dark:bg-white/7 dark:text-stone-300">
                {columns[status].length}
              </span>
              <button
                type="button"
                aria-label={`Add task to ${statusLabels[status]}`}
                onClick={() => onAdd(status)}
                className="ml-auto size-10 rounded-xl text-xl text-stone-500 hover:bg-white dark:hover:bg-stone-800"
              >
                +
              </button>
            </header>
            <div className="grid gap-2.5">
              {columns[status].map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  member={task.assigneeId ? people.get(task.assigneeId) : undefined}
                  dragging={dragged?.id === task.id}
                  moving={move.isPending && move.variables.id === task.id}
                  onEdit={() => onEdit(task)}
                  onDragStart={() => setDragged(task)}
                  onDragEnd={endDrag}
                  onMove={(next) => changeStatus(task, next)}
                />
              ))}
              {(!columns[status].length || target === status) && (
                <button
                  type="button"
                  onClick={() => onAdd(status)}
                  className="rounded-xl border border-dashed border-stone-300 py-6 text-sm text-stone-500 hover:text-indigo-600 dark:border-stone-700 dark:text-stone-400"
                >
                  {target === status ? "Drop here" : "+ Add task"}
                </button>
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
