import { Sheet } from "../../components/sheet";
import { EventForm } from "./event-form";
import type { CalendarEvent } from "./use-events";

type EventSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Edit this rule; otherwise a new event. */
  rule?: CalendarEvent;
  /** For a new one: the day it starts on. */
  date?: string;
};

export function EventSheet({ open, onClose, rule, date }: EventSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={rule ? "Edit event" : "New event"}>
      <EventForm rule={rule} date={date} onDone={onClose} />
    </Sheet>
  );
}
