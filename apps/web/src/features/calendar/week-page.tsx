import { useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Avatar } from "../../components/avatar";
import { Button } from "../../components/button";
import { Card } from "../../components/card";
import { EmptyState } from "../../components/empty-state";
import { Skeleton } from "../../components/skeleton";
import { todayIso } from "../../lib/dates";
import { errorMessage } from "../../lib/error-message";
import { useMembers } from "../household/use-members";
import {
  addDays,
  formatTimeRange,
  longDate,
  weekdayOf,
  weekdayShort,
  weekLabel,
  weekStart,
} from "./calendar-dates";
import { DaySheet } from "./day-sheet";
import { EventSheet } from "./event-sheet";
import { type CalendarEvent, useEvents } from "./use-events";
import { type Occurrence, useOccurrences } from "./use-occurrences";
import { WeekSwitcher } from "./week-switcher";

/** One open sheet at a time: a day's list, an event being edited, or a new event. */
type CalendarSheet =
  | { kind: "day"; date: string }
  | { kind: "edit"; rule: CalendarEvent }
  | { kind: "new"; date?: string };

export function WeekPage() {
  const { date } = useParams({ from: "/calendar/week/$date" });
  const navigate = useNavigate();
  const start = weekStart(date);
  const end = addDays(start, 6);
  const { data: occurrences, isPending, isError, error, refetch } = useOccurrences(start, end);
  const { data: events = [], isPending: eventsPending } = useEvents();
  const { data: members = [] } = useMembers();
  const [sheet, setSheet] = useState<CalendarSheet | null>(null);
  const close = () => setSheet(null);

  if (isPending || eventsPending) return <Skeleton className="h-96" />;

  if (isError) {
    return (
      <EmptyState
        title={`Couldn't load the week of ${weekLabel(start, end)}`}
        action={<Button onClick={() => refetch()}>Retry</Button>}
      >
        {errorMessage(error)}
      </EmptyState>
    );
  }

  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const byDay = new Map<string, Occurrence[]>();
  for (const occurrence of occurrences ?? []) {
    const list = byDay.get(occurrence.date);
    if (list) list.push(occurrence);
    else byDay.set(occurrence.date, [occurrence]);
  }
  const today = todayIso();

  // The sheets render in every branch: the empty state opens "new" too.
  const sheets = (
    <>
      {sheet?.kind === "day" && (
        <DaySheet
          date={sheet.date}
          occurrences={byDay.get(sheet.date) ?? []}
          events={events}
          members={members}
          onClose={close}
          onEdit={(rule) => setSheet({ kind: "edit", rule })}
          onAdd={(iso) => setSheet({ kind: "new", date: iso })}
        />
      )}
      {sheet?.kind === "edit" && <EventSheet open onClose={close} rule={sheet.rule} />}
      {sheet?.kind === "new" && <EventSheet open onClose={close} date={sheet.date} />}
    </>
  );

  if (events.length === 0) {
    return (
      <>
        <EmptyState
          title="No events yet"
          action={<Button onClick={() => setSheet({ kind: "new" })}>+ Add first event</Button>}
        >
          Add work hours, the gym, or anything the household repeats.
        </EmptyState>
        {sheets}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-20 md:pb-0">
      <WeekSwitcher
        start={start}
        onChange={(next) => navigate({ to: "/calendar/week/$date", params: { date: next } })}
      />
      <Card className="divide-y divide-stone-200 md:grid md:grid-cols-7 md:divide-x md:divide-y-0 dark:divide-stone-800">
        {days.map((iso) => {
          const isToday = iso === today;
          const dayOccurrences = byDay.get(iso) ?? [];
          return (
            <div key={iso} className="min-w-0 pb-1">
              <button
                type="button"
                onClick={() => setSheet({ kind: "day", date: iso })}
                aria-label={longDate(iso)}
                className="flex w-full items-center gap-2 px-4 pt-3 pb-1 text-left"
              >
                <span
                  className={`text-sm ${
                    isToday
                      ? "font-semibold text-(--accent-700) dark:text-(--accent-200)"
                      : "font-medium text-stone-700 dark:text-stone-300"
                  }`}
                >
                  {weekdayShort(weekdayOf(iso))}
                </span>
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-xs ${
                    isToday
                      ? "bg-(--accent-600) font-medium text-white"
                      : "text-stone-500 dark:text-stone-400"
                  }`}
                >
                  {Number(iso.slice(8))}
                </span>
              </button>
              {dayOccurrences.map((occurrence) => {
                const rule = events.find((event) => event.id === occurrence.eventId);
                const owner =
                  occurrence.ownerId === null
                    ? undefined
                    : members.find((member) => member.id === occurrence.ownerId);
                const range = formatTimeRange(occurrence.startTime, occurrence.endTime);
                return (
                  <button
                    key={occurrence.eventId}
                    type="button"
                    onClick={() => rule && setSheet({ kind: "edit", rule })}
                    aria-label={`${range}, ${occurrence.title}`}
                    className="flex w-full items-center gap-3 px-4 py-1.5 text-left md:flex-col md:items-start md:gap-0.5"
                  >
                    <span className="w-28 shrink-0 text-sm tabular-nums text-stone-500 md:w-auto md:text-xs">
                      {range}
                    </span>
                    {owner && <Avatar name={owner.name} color={owner.color} size="sm" />}
                    <span className="min-w-0 flex-1 truncate font-medium md:w-full">
                      {occurrence.title}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </Card>
      {sheets}
    </div>
  );
}
