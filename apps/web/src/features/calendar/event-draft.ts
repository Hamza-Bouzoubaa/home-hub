import { isRealDay } from "./calendar-dates";
import type { EventInput } from "./use-calendar-mutations";
import type { CalendarEvent } from "./use-occurrences";

export type Recurrence = CalendarEvent["recurrence"];

/** The event form's state: every field kept, even ones the current repeat kind ignores. */
export type Draft = {
  title: string;
  /** undefined until someone is picked: the form then uses this device's member. */
  ownerId: number | null | undefined;
  recurrence: Recurrence;
  /** Empty until Weekly is picked, which starts from the start date's weekday. */
  weekdays: number[];
  startsOn: string;
  /** "" = no end. */
  until: string;
  allDay: boolean;
  startTime: string;
  endTime: string;
  memo: string;
};

const hhmm = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

/** The next whole hour, one hour long; 9 am when that would run past midnight. */
function nextHour(now: Date) {
  const start = now.getHours() + 1;
  return start < 23 ? [hhmm(start), hhmm(start + 1)] : ["09:00", "10:00"];
}

/** A new event on `date`, or the form for editing `event`. */
export function draftFrom(event: CalendarEvent | undefined, date: string): Draft {
  if (event) {
    return {
      title: event.title,
      ownerId: event.ownerId,
      recurrence: event.recurrence,
      weekdays: event.weekdays ?? [],
      startsOn: event.startsOn,
      until: event.until ?? "",
      allDay: event.allDay,
      // The API sends "HH:MM:SS"; time inputs want "HH:MM".
      startTime: event.startTime?.slice(0, 5) ?? "09:00",
      endTime: event.endTime?.slice(0, 5) ?? "10:00",
      memo: event.memo ?? "",
    };
  }
  const [startTime = "09:00", endTime = "10:00"] = nextHour(new Date());
  return {
    title: "",
    ownerId: undefined,
    recurrence: "none",
    weekdays: [],
    startsOn: date,
    until: "",
    allDay: false,
    startTime,
    endTime,
    memo: "",
  };
}

/** Whether the times are fine: all day, or ending after they start. */
export function timesValid(draft: Draft) {
  return draft.allDay || draft.endTime > draft.startTime;
}

/** Whether the end date is fine: none, or not before the start. */
export function untilValid(draft: Draft) {
  return draft.recurrence === "none" || !draft.until || draft.until >= draft.startsOn;
}

/** What to send to the API for `ownerId`, or null while the draft can't be saved. */
export function toInput(draft: Draft, ownerId: number | null): EventInput | null {
  const title = draft.title.trim();
  if (!title || !isRealDay(draft.startsOn) || !timesValid(draft) || !untilValid(draft)) return null;

  const common = {
    title,
    memo: draft.memo.trim() || null,
    ownerId,
    startsOn: draft.startsOn,
    ...(draft.allDay
      ? { allDay: true as const }
      : { allDay: false as const, startTime: draft.startTime, endTime: draft.endTime }),
  };
  const until = draft.until || null;
  switch (draft.recurrence) {
    case "none":
      return { ...common, recurrence: "none" };
    case "weekly":
      return draft.weekdays.length
        ? { ...common, recurrence: "weekly", weekdays: draft.weekdays, until }
        : null;
    case "monthly":
    case "yearly":
      return { ...common, recurrence: draft.recurrence, until };
  }
}
