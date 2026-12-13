import { Sheet } from "../../components/sheet";
import { EventForm } from "./event-form";
import type { CalendarEvent } from "./use-occurrences";

type EventSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Edit this event's series; otherwise a new event. */
  event?: CalendarEvent;
  /** For a new event: the day it starts (default today). */
  date?: string;
};

export function EventSheet({ open, onClose, event, date }: EventSheetProps) {
  const title = !event ? "New event" : event.recurrence === "none" ? "Edit event" : "Edit series";
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <EventForm event={event} date={date} onDone={onClose} />
    </Sheet>
  );
}
