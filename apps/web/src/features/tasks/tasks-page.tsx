import { useState } from "react";
import { Button } from "../../components/button";
import { EmptyState } from "../../components/empty-state";
import { IconTile } from "../../components/icon-tile";
import { ProgressBar } from "../../components/progress-bar";
import { Skeleton } from "../../components/skeleton";
import { tasksTool } from "../../tools";
import { useMe } from "../household/use-me";
import { useMembers } from "../household/use-members";
import { TaskBoard } from "./task-board";
import { TaskSheet } from "./task-sheet";
import { type Task, type TaskStatus, useTasks } from "./use-tasks";

type Editor = { task?: Task; initialStatus: TaskStatus };

export function TasksPage() {
  const query = useTasks();
  const { data: members = [] } = useMembers();
  const { me } = useMe();
  const [filter, setFilter] = useState("all");
  const [editor, setEditor] = useState<Editor>();
  const tasks = query.data ?? [];
  const visible =
    filter === "all" ? tasks : tasks.filter((task) => String(task.assigneeId) === filter);
  const done = visible.filter((task) => task.status === "done").length;

  return (
    <div className="mx-auto flex max-w-[1480px] flex-col lg:min-h-[calc(100dvh-4rem)]">
      <header className="mb-4 flex items-center gap-2.5">
        <IconTile emoji={tasksTool.emoji} color={tasksTool.accent} size="sm" />
        <h1 className="text-xl font-semibold tracking-tight">Tasks</h1>
        <Button
          className="mr-12 ml-auto md:mr-8 lg:h-9! lg:rounded-lg! lg:px-3!"
          onClick={() => setEditor({ initialStatus: "not_started" })}
        >
          + New task
        </Button>
      </header>
      {query.isPending ? (
        <Skeleton className="h-64" />
      ) : query.isError ? (
        <EmptyState
          title="Couldn't load the board"
          action={<Button onClick={() => query.refetch()}>Retry</Button>}
        />
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-4">
            <select
              aria-label="Filter by assignee"
              className="h-11 min-w-0 max-w-48 truncate rounded-lg border border-stone-200 bg-white px-2 text-sm font-medium text-stone-900 lg:h-8 lg:text-[13px] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:scheme-dark"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All tasks</option>
              {members.map((member) => (
                <option value={member.id} key={member.id}>
                  {member.name}
                  {me?.id === member.id && " (me)"}
                </option>
              ))}
              <option value="null">Unassigned</option>
            </select>
            {visible.length > 0 && (
              <div className="flex shrink-0 items-center gap-3 text-[13px] tabular-nums text-stone-600 dark:text-stone-300">
                <div className="hidden w-32 sm:block">
                  <ProgressBar label="Tasks completed" value={done / visible.length} />
                </div>
                {done} of {visible.length} done
              </div>
            )}
          </div>
          <TaskBoard
            tasks={visible}
            members={members}
            onEdit={(task) => setEditor({ task, initialStatus: task.status })}
            onAdd={(initialStatus) => setEditor({ initialStatus })}
          />
        </>
      )}
      {editor && <TaskSheet {...editor} onClose={() => setEditor(undefined)} />}
    </div>
  );
}
