import { useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../../components/button";
import { Card } from "../../components/card";
import { EmptyState } from "../../components/empty-state";
import { MonthSwitcher } from "../../components/month-switcher";
import { Skeleton } from "../../components/skeleton";
import { monthName, todayIso } from "../../lib/dates";
import { errorMessage } from "../../lib/error-message";
import { type Member, useMembers } from "../household/use-members";
import {
  formatTimeChip,
  longDate,
  type MonthCell,
  monthGrid,
  monthRange,
  WEEKDAYS,
} from "./calendar-dates";
import { DaySheet } from "./day-sheet";
import { EventSheet } from "./event-sheet";
import { type CalendarEvent, useEvents } from "./use-events";
import { type Occurrence, useOccurrences } from "./use-occurrences";

/** One open sheet at a time: a day's list, an event being edited, or a new event. */
type CalendarSheet =
  | { kind: "day"; date: string }
  | { kind: "edit"; rule: CalendarEvent }
  | { kind: "new"; date?: string };

export function MonthPage() {
  const { month } = useParams({ from: "/calendar/$month" });
  const navigate = useNavigate();
  const { from, to } = monthRange(month);
  const { data: occurrences, isPending, isError, error, refetch } = useOccurrences(from, to);
  const { data: events = [], isPending: eventsPending } = useEvents();
  const { data: members = [] } = useMembers();
  const [sheet, setSheet] = useState<CalendarSheet | null>(null);
  const close = () => setSheet(null);

  if (isPending || eventsPending) return <Skeleton className="h-96" />;

  if (isError) {
    return (
      <EmptyState
        title={`Couldn't load ${monthName(month)}`}
        action={<Button onClick={() => refetch()}>Retry</Button>}
      >
        {errorMessage(error)}
      </EmptyState>
    );
  }

  const cells = monthGrid(month);
  const byDay = new Map<string, Occurrence[]>();
  for (const occurrence of occurrences ?? []) {
    const list = byDay.get(occurrence.date);
    if (list) list.push(occurrence);
    else byDay.set(occurrence.date, [occurrence]);
  }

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
      <MonthSwitcher
        month={month}
        onChange={(next) => navigate({ to: "/calendar/$month", params: { month: next } })}
      />
      <Card className="p-2">
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map(({ iso, name }) => (
            <div key={iso} className="py-1 text-center text-xs font-medium text-stone-500">
              {name.slice(0, 3)}
            </div>
          ))}
          {cells.map((cell) => (
            <DayCell
              key={cell.iso}
              cell={cell}
              occurrences={byDay.get(cell.iso) ?? []}
              members={members}
              isToday={cell.iso === todayIso()}
              isOpen={sheet?.kind === "day" && sheet.date === cell.iso}
              onOpen={(iso) => setSheet({ kind: "day", date: iso })}
            />
          ))}
        </div>
      </Card>
      {sheets}
    </div>
  );
}

type DayCellProps = {
  cell: MonthCell;
  occurrences: Occurrence[];
  members: Member[];
  isToday: boolean;
  isOpen: boolean;
  onOpen: (iso: string) => void;
};

function DayCell({ cell, occurrences, members, isToday, isOpen, onOpen }: DayCellProps) {
  const dayNumber = Number(cell.iso.slice(8));
  if (!cell.inMonth) {
    return (
      <div className="flex min-h-18 items-center justify-center rounded-xl bg-stone-50 dark:bg-stone-900/60">
        <span className="text-xs font-medium text-stone-300 dark:text-stone-600">{dayNumber}</span>
      </div>
    );
  }
  const count = occurrences.length;
  return (
    <button
      type="button"
      onClick={() => onOpen(cell.iso)}
      aria-label={longDate(cell.iso)}
      className={`flex min-h-18 flex-col gap-0.5 rounded-xl p-1 text-left font-medium hover:bg-stone-100 dark:hover:bg-stone-800 ${
        isOpen ? "ring-2 ring-(--accent-500)" : ""
      }`}
    >
      <span
        className={`flex size-6 items-center justify-center rounded-full text-xs ${
          isToday
            ? "bg-(--accent-600) font-medium text-white"
            : "text-stone-500 dark:text-stone-400"
        }`}
      >
        {dayNumber}
      </span>
      {occurrences.slice(0, 2).map((occurrence) => (
        <OccurrenceChip key={occurrence.eventId} occurrence={occurrence} members={members} />
      ))}
      {count > 2 && (
        <span className="pl-1.5 text-[10px] leading-none text-stone-400 dark:text-stone-500">
          +{count - 2} more
        </span>
      )}
    </button>
  );
}

function OccurrenceChip({ occurrence, members }: { occurrence: Occurrence; members: Member[] }) {
  const owner =
    occurrence.ownerId === null
      ? undefined
      : members.find((member) => member.id === occurrence.ownerId);
  return (
    <span className="flex items-center gap-1 rounded-full bg-(--accent-500)/15 px-1.5 py-0.5 text-[10px] leading-none text-(--accent-700) dark:text-(--accent-200)">
      {owner && (
        <span
          className="size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: `var(--color-${owner.color}-500)` }}
        />
      )}
      <span className="tabular-nums">{formatTimeChip(occurrence.startTime)}</span>
      <span className="truncate">{occurrence.title}</span>
    </span>
  );
}
