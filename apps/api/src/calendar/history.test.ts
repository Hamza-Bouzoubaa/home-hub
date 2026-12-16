import { describe, expect, it } from "vitest";
import { type CheckIn, summarizeHistory } from "./history";

const done: CheckIn = { status: "done", feeling: null, note: null };
const skipped: CheckIn = { status: "skipped", feeling: null, note: null };
const noteOnly: CheckIn = { status: null, feeling: null, note: "Rainy" };

const today = "2026-12-12";
const summarize = (days: string[], checkIns: [string, CheckIn][]) =>
  summarizeHistory(days, new Map(checkIns), today, "2026-11-12");

describe("streak", () => {
  it("counts done occurrences back from the latest; a skip pauses it", () => {
    const days = ["2026-12-02", "2026-12-04", "2026-12-07", "2026-12-09", "2026-12-11"];
    const summary = summarize(days, [
      ["2026-12-04", done],
      ["2026-12-07", done],
      ["2026-12-09", skipped],
      ["2026-12-11", done],
    ]);
    expect(summary.streak).toBe(3);
  });

  it("ends at a past occurrence without a status, even with a note", () => {
    const summary = summarize(
      ["2026-12-07", "2026-12-09", "2026-12-11"],
      [
        ["2026-12-07", done],
        ["2026-12-09", noteOnly],
        ["2026-12-11", done],
      ],
    );
    expect(summary.streak).toBe(1);
  });

  it("doesn't end because today has no check-in yet", () => {
    const summary = summarize(["2026-12-11", today], [["2026-12-11", done]]);
    expect(summary.streak).toBe(1);
  });
});

describe("last 30 days", () => {
  it("counts done out of settled occurrences, skips included, open today excluded", () => {
    const days = ["2026-11-10", "2026-11-20", "2026-12-01", "2026-12-08", today];
    const summary = summarize(days, [
      ["2026-11-10", done],
      ["2026-11-20", done],
      ["2026-12-08", skipped],
    ]);
    expect(summary.last30).toEqual({ done: 1, total: 3 });
  });
});

describe("recent", () => {
  it("lists occurrences newest first with their check-ins", () => {
    const summary = summarize(["2026-12-09", "2026-12-11"], [["2026-12-11", done]]);
    expect(summary.recent).toEqual([
      { date: "2026-12-11", checkIn: done },
      { date: "2026-12-09", checkIn: null },
    ]);
  });
});
