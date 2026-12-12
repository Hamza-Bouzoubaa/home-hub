import { Avatar } from "../../components/avatar";
import { Button } from "../../components/button";
import { EmptyState } from "../../components/empty-state";
import { Sheet } from "../../components/sheet";
import type { Member } from "../household/use-members";
import { formatTimeRange, longDate, ordinalDay, weekdayRuns } from "./calendar-dates";
import type { CalendarEvent } from "./use-events";
import type { Occurrence } from "./use-occurrences";

/** The rule's repeat shorthand, register-flag style: "Mon–Fri", "the 31st". */
function recurrencePill(rule: CalendarEvent | undefined) {
  if (!rule) return null;
  if (rule.recurrence === "weekly") return weekdayRuns(rule.weekdays ?? []);
  if (rule.recurrence === "monthly") return ordinalDay(rule.dayOfMonth ?? 1);
  return null;
}

type DaySheetProps = {
  date: string;
  /** That day's occurrences, sorted by start time. */
  occurrences: Occurrence[];
  events: CalendarEvent[];
  members: Member[];
  onClose: () => void;
  onEdit: (rule: CalendarEvent) => void;
  onAdd: (date: string) => void;
};

export function DaySheet({
  date,
  occurrences,
  events,
  members,
  onClose,
  onEdit,
  onAdd,
}: DaySheetProps) {
  return (
    <Sheet open onClose={onClose} title={longDate(date)}>
      {occurrences.length === 0 ? (
        <EmptyState title="Nothing on this day" />
      ) : (
        <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 dark:divide-stone-800 dark:border-stone-800">
          {occurrences.map((occurrence) => {
            const rule = events.find((event) => event.id === occurrence.eventId);
            const owner =
              occurrence.ownerId === null
                ? undefined
                : members.find((member) => member.id === occurrence.ownerId);
            const pill = recurrencePill(rule);
            const range = formatTimeRange(occurrence.startTime, occurrence.endTime);
            return (
              <button
                key={occurrence.eventId}
                type="button"
                onClick={() => rule && onEdit(rule)}
                aria-label={`${range}, ${occurrence.title}`}
                className="flex w-full items-center gap-3 px-4 py-3 text-left"
              >
                <span className="w-28 shrink-0 text-sm tabular-nums text-stone-500">{range}</span>
                {owner && <Avatar name={owner.name} color={owner.color} size="sm" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{occurrence.title}</span>
                  {(pill || occurrence.memo) && (
                    <span className="flex min-w-0 items-center gap-2 text-sm text-stone-500">
                      {pill && (
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium dark:bg-stone-800">
                          {pill}
                        </span>
                      )}
                      {occurrence.memo && <span className="truncate">{occurrence.memo}</span>}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
      <Button variant="secondary" className="mt-4 w-full" onClick={() => onAdd(date)}>
        + Add event
      </Button>
    </Sheet>
  );
}
