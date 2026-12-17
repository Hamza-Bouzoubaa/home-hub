import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { resetDb } from "../test/reset-db";

const { api } = testClient(app);
const calendar = api.calendar;

beforeEach(resetDb);

const gym = {
  title: "Gym",
  ownerId: null,
  recurrence: "weekly" as const,
  weekdays: [1, 3, 5],
  startsOn: "2026-12-01",
  allDay: false as const,
  startTime: "18:30",
  endTime: "19:30",
};

const createGym = () => parseResponse(calendar.events.$post({ json: gym }));

const occurrences = (from: string, to: string) =>
  parseResponse(calendar.occurrences.$get({ query: { from, to } }));

/** Invalid payloads bypass the typed client, which already refuses them at compile time. */
const postRaw = (json: unknown) =>
  app.request("/api/calendar/events", {
    method: "POST",
    body: JSON.stringify(json),
    headers: { "content-type": "application/json" },
  });

describe("events", () => {
  it("expands timed and all-day events into occurrences", async () => {
    const created = await createGym();
    await calendar.events.$post({
      json: {
        title: "Birthday",
        ownerId: null,
        recurrence: "yearly",
        startsOn: "2026-12-05",
        allDay: true,
      },
    });

    const list = await occurrences("2026-12-04", "2026-12-07");
    expect(list.map((o) => [o.date, o.event.title, o.checkIn])).toEqual([
      ["2026-12-04", "Gym", null],
      ["2026-12-05", "Birthday", null],
      ["2026-12-07", "Gym", null],
    ]);
    expect(created).toMatchObject({ weekdays: [1, 3, 5], startTime: "18:30:00", until: null });
  });

  it.each([
    ["end before start", { ...gym, endTime: "18:00" }],
    ["until before starts on", { ...gym, until: "2026-11-30" }],
    ["weekly without days", { ...gym, weekdays: [] }],
    ["a malformed time", { ...gym, startTime: "6:30pm" }],
    ["a timed event without times", { ...gym, startTime: undefined }],
  ])("rejects %s", async (_case, json) => {
    expect((await postRaw(json)).status).toBe(400);
  });

  it("replaces fully on patch, dropping fields that no longer apply", async () => {
    const { id } = await createGym();
    const patched = await parseResponse(
      calendar.events[":id"].$patch({
        param: { id: String(id) },
        json: {
          title: "Run",
          ownerId: null,
          recurrence: "none",
          startsOn: "2026-12-20",
          allDay: true,
        },
      }),
    );
    expect(patched).toMatchObject({ weekdays: null, startTime: null, endTime: null, allDay: true });
  });

  it("404s on a missing event", async () => {
    const res = await calendar.events[":id"].$delete({ param: { id: "999" } });
    expect(res.status).toBe(404);
  });
});

describe("check-ins", () => {
  const checkIn = (id: number, date: string, json: Parameters<typeof put>[0]["json"]) =>
    put({ param: { id: String(id), date }, query: { today: "2026-12-14" }, json });
  const put = calendar.events[":id"]["check-ins"][":date"].$put;

  it("saves done, feeling and note on one occurrence, and clears when emptied", async () => {
    const { id } = await createGym();
    await checkIn(id, "2026-12-09", { status: "done", feeling: 4, note: " New squat PR " });

    const saved = await occurrences("2026-12-09", "2026-12-09");
    expect(saved[0]?.checkIn).toEqual({ status: "done", feeling: 4, note: "New squat PR" });

    await checkIn(id, "2026-12-09", { status: null, feeling: null, note: "" });
    expect((await occurrences("2026-12-09", "2026-12-09"))[0]?.checkIn).toBeNull();
  });

  it("refuses a day the event doesn't happen: wrong weekday, before it starts, after it ends", async () => {
    const { id } = await parseResponse(
      calendar.events.$post({ json: { ...gym, until: "2026-12-11" } }),
    );
    const done = { status: "done", feeling: null, note: null } as const;
    const statuses = await Promise.all(
      ["2026-12-08", "2026-11-30", "2026-12-14"].map(
        async (day) => (await checkIn(id, day, done)).status,
      ),
    );
    expect(statuses).toEqual([422, 422, 422]);
  });

  it("only takes a feeling for a done occurrence", async () => {
    const { id } = await createGym();
    const res = await checkIn(id, "2026-12-09", { status: "skipped", feeling: 2, note: null });
    expect(res.status).toBe(400);
  });

  it("disappear with their event", async () => {
    const { id } = await createGym();
    await checkIn(id, "2026-12-09", { status: "done", feeling: null, note: null });
    await calendar.events[":id"].$delete({ param: { id: String(id) } });
    expect(await occurrences("2026-12-09", "2026-12-09")).toEqual([]);
  });

  it("feed the history streak", async () => {
    const { id } = await createGym();
    for (const date of ["2026-12-02", "2026-12-04", "2026-12-07"]) {
      await checkIn(id, date, { status: "done", feeling: null, note: null });
    }
    await checkIn(id, "2026-12-09", { status: "skipped", feeling: null, note: "Late at work" });

    const history = await parseResponse(
      calendar.events[":id"].history.$get({
        param: { id: String(id) },
        query: { today: "2026-12-11" },
      }),
    );
    expect(history).toMatchObject({ streak: 3, last30: { done: 3, total: 4 } });
    expect(history.recent.slice(0, 2)).toEqual([
      { date: "2026-12-11", scheduled: true, checkIn: null },
      {
        date: "2026-12-09",
        scheduled: true,
        checkIn: { status: "skipped", feeling: null, note: "Late at work" },
      },
    ]);
  });

  it("stay in the history when the series moves to other days", async () => {
    const { id } = await createGym();
    await checkIn(id, "2026-12-07", { status: "done", feeling: 5, note: null });
    await calendar.events[":id"].$patch({
      param: { id: String(id) },
      json: { ...gym, weekdays: [2, 4] },
    });

    const history = await parseResponse(
      calendar.events[":id"].history.$get({
        param: { id: String(id) },
        query: { today: "2026-12-08" },
      }),
    );
    expect(history.recent[1]?.scheduled).toBe(false);
    expect(history.recent.map((entry) => [entry.date, entry.checkIn?.status ?? null])).toEqual([
      ["2026-12-08", null],
      ["2026-12-07", "done"],
      ["2026-12-03", null],
      ["2026-12-01", null],
    ]);
  });

  it("continues a streak across pages and keeps the summary anchored to today", async () => {
    const { id } = await parseResponse(
      calendar.events.$post({ json: { ...gym, recurrence: "monthly", startsOn: "2023-12-31" } }),
    );
    for (let month = 0; month < 36; month++) {
      const date = new Date(Date.UTC(2024, month, 0)).toISOString().slice(0, 10);
      await checkIn(id, date, { status: "done", feeling: null, note: null });
    }
    const get = calendar.events[":id"].history.$get;
    const param = { id: String(id) };
    const today = "2026-11-30";
    const first = await parseResponse(get({ param, query: { today } }));
    const summary = { streak: 36, last30: { done: 1, total: 1 }, checkInCount: 36 };
    expect(first).toMatchObject({ ...summary, nextBefore: "2024-06-30" });
    const older = await parseResponse(get({ param, query: { today, before: "2024-06-30" } }));
    expect(older).toMatchObject({ ...summary, nextBefore: null });
    expect(older.recent.map(({ date }) => date)).toEqual([
      "2024-05-31",
      "2024-04-30",
      "2024-03-31",
      "2024-02-29",
      "2024-01-31",
      "2023-12-31",
    ]);
  });
});
