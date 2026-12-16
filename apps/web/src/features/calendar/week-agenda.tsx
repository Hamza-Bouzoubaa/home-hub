import { AgendaHeading } from "./agenda-heading";
import { weekdayName } from "./calendar-format";
import { DayAgenda } from "./day-agenda";
import type { Occurrence } from "./use-occurrences";

type WeekAgendaProps = {
  days: string[];
  byDay: Map<string, Occurrence[]>;
  today: string;
  onOpen: (occurrence: Occurrence) => void;
};

/** The phone week: every day's agenda in turn, empty days as one quiet line. */
export function WeekAgenda({ days, byDay, today, onOpen }: WeekAgendaProps) {
  return (
    <div>
      {days.map((day) => {
        const occurrences = byDay.get(day) ?? [];
        const title = `${weekdayName(day)} ${Number(day.slice(8))}`;
        if (occurrences.length === 0) {
          return (
            <h3
              key={day}
              className="mx-0.5 mt-3 mb-1 flex gap-2 text-[13px] font-semibold text-stone-500"
            >
              {title}
              <span className="font-normal text-stone-400">Nothing planned</span>
            </h3>
          );
        }
        return (
          <section key={day}>
            <AgendaHeading title={title} isToday={day === today} />
            <DayAgenda occurrences={occurrences} onOpen={onOpen} />
          </section>
        );
      })}
    </div>
  );
}
