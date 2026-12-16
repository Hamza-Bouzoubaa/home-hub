import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { longDate } from "./calendar-format";
import { DayAgenda } from "./day-agenda";
import type { Occurrence } from "./use-occurrences";

type DaySheetProps = {
  /** The day shown; closed when undefined. */
  day: string | undefined;
  occurrences: Occurrence[];
  onClose: () => void;
  onOpen: (occurrence: Occurrence) => void;
  onAdd: () => void;
};

/** A whole day's agenda in a dialog: what a click on a desktop month cell opens. */
export function DaySheet({ day, occurrences, onClose, onOpen, onAdd }: DaySheetProps) {
  return (
    <Sheet open={day !== undefined} onClose={onClose} title={day ? longDate(day) : ""}>
      <DayAgenda occurrences={occurrences} onOpen={onOpen} />
      <Button onClick={onAdd} className="mt-4 w-full">
        + Add an event
      </Button>
    </Sheet>
  );
}
