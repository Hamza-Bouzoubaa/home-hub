import { describe, expect, it } from "vitest";
import { type EventRule, occurrencesFor } from "./expand";

function rule(overrides: Partial<EventRule>): EventRule {
  return {
    id: 1,
    title: "Event",
    memo: null,
    ownerId: null,
    recurrence: "weekly",
    startsOn: "2026-01-01",
    until: null,
    weekdays: [1],
    allDay: false,
    startTime: "09:00:00",
    endTime: "17:00:00",
    createdAt: new Date(),
    ...overrides,
  };
}

const days = (rules: EventRule[], from: string, to: string) =>
  occurrencesFor(rules, from, to).map((occurrence) => occurrence.date);

describe("weekly", () => {
  it("hits only the listed weekdays, Sunday as 7, across a month boundary", () => {
    const gym = rule({ weekdays: [1, 3, 7] });
    expect(days([gym], "2026-11-28", "2026-12-06")).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-02",
      "2026-12-06",
    ]);
  });
});

describe("the starts-on / until window", () => {
  it("never happens before it starts or after it ends", () => {
    const work = rule({ weekdays: [1, 2, 3, 4, 5], startsOn: "2026-12-09", until: "2026-12-15" });
    expect(days([work], "2026-12-01", "2026-12-31")).toEqual([
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-14",
      "2026-12-15",
    ]);
  });
});

describe("monthly", () => {
  it("repeats on the start's day; shorter months use their last day", () => {
    const rent = rule({ recurrence: "monthly", weekdays: null, startsOn: "2027-01-31" });
    expect(days([rent], "2027-01-01", "2027-04-30")).toEqual([
      "2027-01-31",
      "2027-02-28",
      "2027-03-31",
      "2027-04-30",
    ]);
  });
});

describe("yearly", () => {
  it("repeats on the same month and day each year", () => {
    const birthday = rule({ recurrence: "yearly", weekdays: null, startsOn: "2026-03-14" });
    expect(days([birthday], "2026-01-01", "2028-12-31")).toEqual([
      "2026-03-14",
      "2027-03-14",
      "2028-03-14",
    ]);
  });

  it("puts a Feb 29 start on Feb 28 outside leap years", () => {
    const leap = rule({ recurrence: "yearly", weekdays: null, startsOn: "2024-02-29" });
    expect(days([leap], "2026-01-01", "2028-12-31")).toEqual([
      "2026-02-28",
      "2027-02-28",
      "2028-02-29",
    ]);
  });
});

describe("one-off", () => {
  it("happens only on its date", () => {
    const dentist = rule({ recurrence: "none", weekdays: null, startsOn: "2026-12-15" });
    expect(days([dentist], "2026-12-01", "2026-12-31")).toEqual(["2026-12-15"]);
  });
});

describe("ordering", () => {
  it("puts all-day events first, then by start time, then by id", () => {
    const late = rule({
      id: 1,
      recurrence: "none",
      weekdays: null,
      startsOn: "2026-12-12",
      startTime: "18:00:00",
      endTime: "19:00:00",
    });
    const early = rule({
      id: 2,
      recurrence: "none",
      weekdays: null,
      startsOn: "2026-12-12",
      startTime: "08:00:00",
      endTime: "09:00:00",
    });
    const holiday = rule({
      id: 3,
      recurrence: "none",
      weekdays: null,
      startsOn: "2026-12-12",
      allDay: true,
      startTime: null,
      endTime: null,
    });
    const order = occurrencesFor([late, early, holiday], "2026-12-12", "2026-12-12");
    expect(order.map((occurrence) => occurrence.event.id)).toEqual([3, 2, 1]);
  });
});
