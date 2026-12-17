import { type FormEvent, useId, useState } from "react";
import { Button } from "../../components/button";
import { PersonPicker } from "../../components/person-picker";
import { DatePicker } from "../../components/pickers/date-picker";
import { SegmentedControl } from "../../components/segmented-control";
import { Sheet } from "../../components/sheet";
import { TextInput } from "../../components/text-input";
import { errorMessage } from "../../lib/error-message";
import { useMe } from "../household/use-me";
import {
  statuses,
  statusLabels,
  type Task,
  type TaskInput,
  type TaskStatus,
  useDeleteTask,
  useSaveTask,
} from "./use-tasks";

const statusOptions = statuses.map((value) => ({ value, label: statusLabels[value] }));
const sectionLabel = "mb-2 block text-xs font-semibold tracking-wide text-stone-500 uppercase";
const errorClass = "text-sm text-rose-600 dark:text-rose-400";

type TaskSheetProps = { task?: Task; initialStatus: TaskStatus; onClose: () => void };

export function TaskSheet({ task, initialStatus, onClose }: TaskSheetProps) {
  const fieldId = useId();
  const { me } = useMe();
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState(task?.status ?? initialStatus);
  const [startsOn, setStartsOn] = useState(task?.startsOn ?? "");
  const [dueOn, setDueOn] = useState(task?.dueOn ?? "");
  // Members can load after opening. Only undefined defaults to me; null means Unassigned.
  const [pickedId, setPickedId] = useState(task?.assigneeId);
  const assigneeId = pickedId === undefined ? (me?.id ?? null) : pickedId;
  const [confirming, setConfirming] = useState(false);
  const save = useSaveTask();
  const remove = useDeleteTask();
  const pending = save.isPending || remove.isPending;
  const error = confirming ? remove.error : save.error;
  const blankTitle = !title.trim();
  const invalidDates = !!startsOn && !!dueOn && dueOn < startsOn;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (confirming || pending || blankTitle || invalidDates) return;
    const json: TaskInput = {
      title: title.trim(),
      description: description.trim() || null,
      assigneeId,
      status,
      startsOn: startsOn || null,
      dueOn: dueOn || null,
    };
    save.mutate({ id: task?.id, json }, { onSuccess: onClose });
  }

  return (
    <Sheet open onClose={onClose} title={task ? "Edit task" : "New task"}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <fieldset disabled={pending || confirming} className="flex min-w-0 flex-col gap-4">
          <div>
            <TextInput
              aria-label="Title"
              placeholder="What needs doing?"
              required
              maxLength={120}
              data-autofocus={task ? undefined : true}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-invalid={!!title && blankTitle}
              aria-describedby={title && blankTitle ? `${fieldId}-title-error` : undefined}
              className="h-13! w-full text-lg! font-semibold"
            />
            {title && blankTitle && (
              <p id={`${fieldId}-title-error`} role="alert" className={errorClass}>
                Enter a title, not just spaces.
              </p>
            )}
          </div>
          <fieldset className="min-w-0">
            <legend className={sectionLabel}>Status</legend>
            <SegmentedControl
              options={statusOptions}
              value={status}
              onChange={setStatus}
              className="[&>button]:h-11 [&>button]:leading-tight"
            />
          </fieldset>
          <div>
            <p className={sectionLabel}>Assigned to</p>
            <PersonPicker value={assigneeId} onChange={setPickedId} everyoneLabel="Unassigned" />
          </div>
          <div>
            <div className="grid gap-3 min-[360px]:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor={`${fieldId}-start`} className={sectionLabel}>
                  Start date
                </label>
                <DatePicker
                  id={`${fieldId}-start`}
                  label="Start date"
                  clearable
                  value={startsOn}
                  onChange={setStartsOn}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor={`${fieldId}-due`} className={sectionLabel}>
                  Due date
                </label>
                <DatePicker
                  id={`${fieldId}-due`}
                  label="Due date"
                  clearable
                  min={startsOn}
                  value={dueOn}
                  onChange={setDueOn}
                />
              </div>
            </div>
            {invalidDates && (
              <p id={`${fieldId}-date-error`} role="alert" className={errorClass}>
                The due date can't be before the start date.
              </p>
            )}
          </div>
          <div>
            <label htmlFor={`${fieldId}-description`} className={sectionLabel}>
              Description
            </label>
            <textarea
              id={`${fieldId}-description`}
              placeholder="Optional"
              rows={2}
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="block w-full resize-y rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-base outline-none placeholder:text-stone-400 focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/20 sm:text-sm dark:border-stone-700 dark:bg-stone-950"
            />
          </div>
        </fieldset>
        {error && (
          <p role="alert" className={errorClass}>
            {errorMessage(error)}
          </p>
        )}
        {task && confirming ? (
          <div className="rounded-2xl bg-rose-50 p-4 dark:bg-rose-500/10">
            <p role="alert" className="font-semibold wrap-anywhere">
              Delete {task.title}? This can't be undone.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="secondary" disabled={pending} onClick={() => setConfirming(false)}>
                Keep it
              </Button>
              <Button
                variant="danger"
                disabled={pending}
                onClick={() => remove.mutate(task.id, { onSuccess: onClose })}
              >
                {pending ? "Deleting…" : "Delete"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex gap-2 md:justify-end">
            {task && (
              <Button
                variant="ghost"
                disabled={pending}
                onClick={() => {
                  remove.reset();
                  setConfirming(true);
                }}
                className="text-rose-600! md:mr-auto dark:text-rose-400!"
              >
                Delete
              </Button>
            )}
            <Button variant="secondary" onClick={onClose} className="hidden md:inline-flex">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={blankTitle || invalidDates || pending}
              className="flex-1 md:flex-none"
            >
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>
        )}
      </form>
    </Sheet>
  );
}
