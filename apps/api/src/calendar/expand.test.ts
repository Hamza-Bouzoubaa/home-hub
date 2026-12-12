import { describe, expect, it } from "vitest";
import { type EventRule, occurrencesFor } from "./expand";

function rule(overrides: Partial<EventRule>): EventRule {
  return {
    id: 1,
    title: "Event",
    memo: null,
    ownerId: null,
    recurrence: "weekly",
    date: null,
    weekdays: [1],
    dayOfMonth: null,
    startTime: "09:00:00",
    endTime: "17:00:00",
    ...overrides,
  };
}

describe("weekly rules", () => {
  it("hits only the listed weekdays", () => {
    // 2026-12-07 is a Monday; 2026-12-13 the Sunday after it.
    const work = rule({ recurrence: "weekly", weekdays: [1, 2, 3, 4, 5] });
    const dates = occurrencesFor([work], "2026-12-07", "2026-12-13").map((o) => o.date);
    expect(dates).toEqual(["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"]);
  });

  it("counts Sunday as weekday 7", () => {
    const sunday = rule({ recurrence: "weekly", weekdays: [7] });
    const dates = occurrencesFor([sunday], "2026-12-13", "2026-12-13").map((o) => o.date);
    expect(dates).toEqual(["2026-12-13"]);
  });

  it("crosses a month boundary", () => {
    // Sun 2026-11-29 through Sat 2026-12-05.
    const work = rule({ recurrence: "weekly", weekdays: [1, 2, 3, 4, 5] });
    const dates = occurrencesFor([work], "2026-11-29", "2026-12-05").map((o) => o.date);
    expect(dates).toEqual(["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"]);
  });
});

describe("monthly rules", () => {
  const rent = rule({ recurrence: "monthly", dayOfMonth: 31 });

  it("clamps day 31 to February's last day", () => {
    // 2026 is not a leap year; 2028 is.
    expect(occurrencesFor([rent], "2026-02-01", "2026-02-28").map((o) => o.date)).toEqual([
      "2026-02-28",
    ]);
    expect(occurrencesFor([rent], "2028-02-01", "2028-02-29").map((o) => o.date)).toEqual([
      "2028-02-29",
    ]);
  });

  it("keeps day 31 in long months", () => {
    expect(occurrencesFor([rent], "2026-12-01", "2026-12-31").map((o) => o.date)).toEqual([
      "2026-12-31",
    ]);
  });

  it("clamps day 30 in short months, once", () => {
    const thing = rule({ recurrence: "monthly", dayOfMonth: 30 });
    expect(occurrencesFor([thing], "2026-02-01", "2026-02-28").map((o) => o.date)).toEqual([
      "2026-02-28",
    ]);
    // April has 30 days: one occurrence on the 30th, no clamped duplicate.
    expect(occurrencesFor([thing], "2026-04-01", "2026-04-30").map((o) => o.date)).toEqual([
      "2026-04-30",
    ]);
  });
});

describe("one-off rules", () => {
  it("appears only on its date", () => {
    const dinner = rule({ recurrence: "none", date: "2026-12-20" });
    expect(occurrencesFor([dinner], "2026-12-01", "2026-12-31").map((o) => o.date)).toEqual([
      "2026-12-20",
    ]);
    expect(occurrencesFor([dinner], "2026-12-21", "2026-12-31")).toEqual([]);
  });
});

describe("the range and ordering", () => {
  it("includes both end days", () => {
    const everyDay = rule({ recurrence: "weekly", weekdays: [1, 2, 3, 4, 5, 6, 7] });
    const dates = occurrencesFor([everyDay], "2026-12-07", "2026-12-08").map((o) => o.date);
    expect(dates).toEqual(["2026-12-07", "2026-12-08"]);
  });

  it("orders by start time, then event id", () => {
    const work = rule({ id: 1, title: "Work", startTime: "09:00:00", endTime: "17:00:00" });
    const standup = rule({
      id: 3,
      title: "Standup",
      startTime: "09:00:00",
      endTime: "09:15:00",
    });
    const gym = rule({
      id: 2,
      title: "Gym",
      startTime: "18:00:00",
      endTime: "19:00:00",
    });
    const titles = occurrencesFor([gym, work, standup], "2026-12-07", "2026-12-07").map(
      (o) => o.title,
    );
    expect(titles).toEqual(["Work", "Standup", "Gym"]);
  });
});
