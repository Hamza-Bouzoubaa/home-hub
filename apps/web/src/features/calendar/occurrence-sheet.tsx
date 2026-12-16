import { useState } from "react";
import { Sheet } from "../../components/sheet";
import { CheckInPanel } from "./check-in-panel";
import { EventSheet } from "./event-sheet";
import { HistorySheet } from "./history-sheet";
import type { CalendarEvent, Occurrence } from "./use-occurrences";

type OccurrenceSheetProps = { occurrence: Occurrence | undefined; onClose: () => void };

/**
 * An occurrence's sheet (open while `occurrence` is set). Its history and the series editor
 * replace it rather than stacking, so only one sheet is open at a time; closing them comes back
 * here, and closing this one closes everything.
 */
export function OccurrenceSheet({ occurrence, onClose }: OccurrenceSheetProps) {
  // The event is kept with the view: saving an edit can move it off the opened day.
  const [next, setNext] = useState<{ view: "history" | "edit"; event: CalendarEvent }>();
  // A day picked in the history, shown instead of `occurrence` until everything closes.
  const [picked, setPicked] = useState<Occurrence>();
  const shown = picked ?? occurrence;

  function close() {
    setPicked(undefined);
    onClose();
  }

  return (
    <>
      <Sheet
        open={Boolean(shown) && !next}
        // <dialog> also reports a close when hidden to switch views; only a real close counts.
        onClose={() => !next && close()}
        title={shown?.event.title ?? ""}
      >
        {shown && (
          <CheckInPanel
            key={`${shown.event.id}:${shown.date}`}
            occurrence={shown}
            onHistory={() => setNext({ view: "history", event: shown.event })}
            onEdit={() => setNext({ view: "edit", event: shown.event })}
          />
        )}
      </Sheet>
      <HistorySheet
        event={next?.view === "history" ? next.event : undefined}
        onPick={(entry) => {
          if (!next) return;
          setPicked({ event: next.event, ...entry });
          setNext(undefined);
        }}
        onClose={() => setNext(undefined)}
      />
      <EventSheet
        open={next?.view === "edit"}
        event={next?.event}
        // Back to the live occurrence: a picked day may have been edited away or deleted.
        onClose={() => {
          setPicked(undefined);
          setNext(undefined);
        }}
      />
    </>
  );
}
