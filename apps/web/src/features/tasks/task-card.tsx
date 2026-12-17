import { Avatar } from "../../components/avatar";
import type { Member } from "../household/use-members";
import { TaskDates } from "./task-dates";
import { statuses, statusLabels, type Task, type TaskStatus } from "./use-tasks";

type TaskCardProps = {
  task: Task;
  member?: Member;
  dragging: boolean;
  moving: boolean;
  onEdit: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (status: TaskStatus) => void;
};

export function TaskCard({
  task,
  member,
  dragging,
  moving,
  onEdit,
  onDragStart,
  onDragEnd,
  onMove,
}: TaskCardProps) {
  return (
    <article
      draggable={!moving}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(task.id));
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      aria-busy={moving}
      className={`relative min-w-0 rounded-xl bg-white shadow-xs ring-1 ring-stone-900/6 hover:ring-indigo-400/60 motion-safe:transition-[opacity,box-shadow,translate] dark:bg-stone-900 dark:ring-white/10 dark:hover:ring-indigo-400/60 ${dragging ? "opacity-35" : "motion-safe:starting:translate-y-1 motion-safe:starting:opacity-50"}`}
    >
      <button
        type="button"
        aria-label={`Edit ${task.title}`}
        onClick={onEdit}
        disabled={moving}
        className="block w-full cursor-grab rounded-xl px-3 pt-2.5 pb-1.5 text-left active:cursor-grabbing focus-visible:outline-indigo-500"
      >
        <span
          className={`line-clamp-2 text-sm font-semibold wrap-anywhere ${task.status === "done" ? "text-stone-500 line-through dark:text-stone-400" : ""}`}
        >
          {task.title}
        </span>
        {task.description && (
          <span className="mt-0.5 block truncate text-[13px] text-stone-600 dark:text-stone-400">
            {task.description}
          </span>
        )}
        <span className="mt-1 flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 pr-14 text-xs text-stone-600 dark:text-stone-400">
          <span className="flex min-w-0 items-center gap-1.5">
            {member && <Avatar name={member.name} color={member.color} size="sm" />}
            <span className="truncate">{member?.name ?? "Unassigned"}</span>
          </span>
          <TaskDates task={task} />
        </span>
      </button>
      {/* The entire footer still opens the editor except for this touch and keyboard target. */}
      <label className="absolute right-1 bottom-0 flex h-11 items-center gap-1 rounded-lg px-2 text-xs font-medium text-stone-600 hover:text-indigo-700 focus-within:ring-2 focus-within:ring-indigo-400 lg:bottom-1.5 lg:h-8 dark:text-stone-300 dark:hover:text-indigo-300">
        Move
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="m3 4.5 3 3 3-3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <select
          aria-label={`Move ${task.title}`}
          className="absolute inset-0 w-full cursor-pointer opacity-0 dark:scheme-dark"
          value={task.status}
          disabled={moving}
          onChange={(event) => onMove(event.target.value as TaskStatus)}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}
