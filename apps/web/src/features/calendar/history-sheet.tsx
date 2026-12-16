import { Sheet } from "../../components/sheet";
import { HistoryDetails } from "./history-details";
import type { HistoryEntry } from "./history-list";
import type { CalendarEvent } from "./use-occurrences";

type HistorySheetProps = {
  event: CalendarEvent | undefined;
  onPick: (entry: HistoryEntry) => void;
  onClose: () => void;
};

/** How a repeating event has gone lately; open while `event` is set. */
export function HistorySheet({ event, onPick, onClose }: HistorySheetProps) {
  return (
    <Sheet open={Boolean(event)} onClose={onClose} title={event?.title ?? ""}>
      {event && <HistoryDetails event={event} onPick={onPick} />}
    </Sheet>
  );
}
