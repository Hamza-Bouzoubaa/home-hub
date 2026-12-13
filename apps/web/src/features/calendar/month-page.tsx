import { useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { MonthSwitcher } from "../../components/month-switcher";
import { monthName, todayIso } from "../../lib/dates";
import { AgendaHeading } from "./agenda-heading";
import { addDays, monthGrid, weekStart } from "./calendar-dates";
import { longDate } from "./calendar-format";
import { DayAgenda } from "./day-agenda";
import { DaySheet } from "./day-sheet";
import { EventSheet } from "./event-sheet";
import { groupByDay } from "./group-by-day";
import { MonthGrid } from "./month-grid";
import { OccurrenceSheet } from "./occurrence-sheet";
import { RangeState } from "./range-state";
import { useOccurrences } from "./use-occurrences";
import { useOpenedOccurrence } from "./use-opened-occurrence";

/** Same breakpoint as Tailwind's `md:`, where the month grows into a grid of chips. */
const desktop = "(min-width: 768px)";

/** The month: a grid of the weeks it touches, and the selected day's plans under it on phones. */
export function MonthPage() {
  const { month } = useParams({ from: "/calendar/$month" });
  const navigate = useNavigate();
  const from = weekStart(`${month}-01`);
  const query = useOccurrences(from, addDays(from, monthGrid(month).length - 1));
  const occurrences = query.data ?? [];
  const byDay = groupByDay(occurrences);
  const opened = useOpenedOccurrence(occurrences);
  const [picked, setPicked] = useState<{ month: string; day: string }>();
  const [dayShown, setDayShown] = useState<string>();
  const [adding, setAdding] = useState<string>();

  const today = todayIso();
  // A pick belongs to the month it was made in: changing month starts again from today or the 1st.
  const selected =
    picked?.month === month ? picked.day : today.startsWith(month) ? today : `${month}-01`;

  function pick(day: string) {
    // Phones show the picked day under the grid; desktops have no room left, so a click on a
    // day's empty space adds an event there instead ("+N more" shows the whole day).
    if (window.matchMedia(desktop).matches) setAdding(day);
    else setPicked({ month, day });
  }

  return (
    <div className="flex flex-col gap-4">
      <MonthSwitcher
        month={month}
        onChange={(next) => navigate({ to: "/calendar/$month", params: { month: next } })}
      />
      <RangeState query={query} period={monthName(month, { year: false })}>
        <MonthGrid
          month={month}
          byDay={byDay}
          today={today}
          selected={selected}
          onPick={pick}
          onMore={setDayShown}
          onOpen={opened.open}
        />
        <section className="md:hidden">
          <AgendaHeading
            title={longDate(selected)}
            isToday={selected === today}
            onAdd={() => setAdding(selected)}
          />
          <DayAgenda occurrences={byDay.get(selected) ?? []} onOpen={opened.open} />
        </section>
      </RangeState>
      <DaySheet
        day={dayShown}
        occurrences={byDay.get(dayShown ?? "") ?? []}
        onClose={() => setDayShown(undefined)}
        onOpen={(occurrence) => {
          setDayShown(undefined);
          opened.open(occurrence);
        }}
        onAdd={() => {
          setDayShown(undefined);
          setAdding(dayShown);
        }}
      />
      <OccurrenceSheet occurrence={opened.occurrence} onClose={opened.close} />
      <EventSheet open={adding !== undefined} date={adding} onClose={() => setAdding(undefined)} />
    </div>
  );
}
