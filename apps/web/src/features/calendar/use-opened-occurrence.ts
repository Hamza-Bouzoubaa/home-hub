import { useState } from "react";
import type { Occurrence } from "./use-occurrences";

/**
 * Which occurrence's sheet is open. Kept as event + day and looked up in the latest data,
 * so deleting the event (or moving it off that day) closes the sheet.
 */
export function useOpenedOccurrence(occurrences: Occurrence[]) {
  const [opened, setOpened] = useState<{ eventId: number; date: string }>();
  return {
    occurrence: occurrences.find(
      ({ event, date }) => event.id === opened?.eventId && date === opened.date,
    ),
    open: ({ event, date }: Occurrence) => setOpened({ eventId: event.id, date }),
    close: () => setOpened(undefined),
  };
}
