import { Card } from "../../components/card";
import { OccurrenceRow } from "./occurrence-row";
import type { Occurrence } from "./use-occurrences";

type DayAgendaProps = { occurrences: Occurrence[]; onOpen: (occurrence: Occurrence) => void };

/** A day's occurrences as a list, all-day first then by start time (the API's order). */
export function DayAgenda({ occurrences, onOpen }: DayAgendaProps) {
  if (occurrences.length === 0) {
    return <Card className="p-3.5 text-sm text-stone-500">Nothing planned. Enjoy the day ☀️</Card>;
  }
  return (
    <Card className="divide-y divide-stone-200 px-3.5 dark:divide-stone-800">
      {occurrences.map((occurrence) => (
        <OccurrenceRow key={occurrence.event.id} occurrence={occurrence} onOpen={onOpen} />
      ))}
    </Card>
  );
}
