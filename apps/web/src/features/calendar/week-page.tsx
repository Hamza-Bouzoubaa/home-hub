import { useNavigate, useParams } from "@tanstack/react-router";
import { PeriodSwitcher } from "../../components/period-switcher";
import { todayIso } from "../../lib/dates";
import { addDays, weekDays, weekStart } from "./calendar-dates";
import { weekLabel } from "./calendar-format";
import { groupByDay } from "./group-by-day";
import { OccurrenceSheet } from "./occurrence-sheet";
import { RangeState } from "./range-state";
import { TimeGrid } from "./time-grid";
import { useOccurrences } from "./use-occurrences";
import { useOpenedOccurrence } from "./use-opened-occurrence";
import { WeekAgenda } from "./week-agenda";

/** The week containing the URL's day: an agenda on phones, a time grid from 768px. */
export function WeekPage() {
  const { date } = useParams({ from: "/calendar/week/$date" });
  const navigate = useNavigate();
  const start = weekStart(date);
  const end = addDays(start, 6);
  const days = weekDays(start);
  const query = useOccurrences(start, end);
  const occurrences = query.data ?? [];
  const byDay = groupByDay(occurrences);
  const opened = useOpenedOccurrence(occurrences);

  const today = todayIso();
  const isThisWeek = days.includes(today);
  const goTo = (day: string) => navigate({ to: "/calendar/week/$date", params: { date: day } });
  const label = weekLabel(start, end);

  return (
    <div className="flex flex-col gap-4">
      <PeriodSwitcher
        label={label}
        unit="week"
        value={date}
        onPick={goTo}
        onPrevious={() => goTo(addDays(start, -7))}
        onNext={() => goTo(addDays(start, 7))}
        onToday={isThisWeek ? undefined : () => goTo(today)}
      />
      <RangeState query={query} period={label}>
        <div className="md:hidden">
          <WeekAgenda days={days} byDay={byDay} today={today} onOpen={opened.open} />
        </div>
        <div className="hidden md:block">
          <TimeGrid days={days} byDay={byDay} today={today} onOpen={opened.open} />
        </div>
      </RangeState>
      <OccurrenceSheet occurrence={opened.occurrence} onClose={opened.close} />
    </div>
  );
}
