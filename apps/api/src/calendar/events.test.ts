import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { db } from "../db/client";
import { events } from "../db/schema/calendar";
import { resetDb } from "../test/reset-db";

const { api } = testClient(app);

beforeEach(async () => {
  await resetDb();
});

/** The typed client rejects invalid payloads at compile time, so bad ones go through fetch directly. */
function postEvent(json: unknown) {
  return app.request("/api/calendar/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(json),
  });
}

async function seedEvent(values: typeof events.$inferInsert) {
  const [row] = await db.insert(events).values(values).returning();
  if (!row) throw new Error("Seed failed");
  return row;
}

describe("creating events", () => {
  it("stores a weekly rule", async () => {
    const row = await parseResponse(
      api.calendar.events.$post({
        json: {
          title: "Work",
          recurrence: "weekly",
          weekdays: [1, 2, 3, 4, 5],
          startTime: "09:00",
          endTime: "17:00",
        },
      }),
    );
    expect(row).toMatchObject({
      title: "Work",
      recurrence: "weekly",
      weekdays: [1, 2, 3, 4, 5],
      startTime: "09:00:00",
      endTime: "17:00:00",
    });
  });

  it("stores one-off and monthly rules", async () => {
    const dinner = await parseResponse(
      api.calendar.events.$post({
        json: {
          title: "Dinner",
          recurrence: "none",
          date: "2026-12-20",
          startTime: "19:00",
          endTime: "21:00",
        },
      }),
    );
    expect(dinner.date).toBe("2026-12-20");
    const rent = await parseResponse(
      api.calendar.events.$post({
        json: {
          title: "Rent",
          recurrence: "monthly",
          dayOfMonth: 1,
          startTime: "10:00",
          endTime: "10:30",
        },
      }),
    );
    expect(rent.dayOfMonth).toBe(1);
  });
});

describe("invalid events", () => {
  it.each([
    [
      "weekly without weekdays",
      { title: "X", recurrence: "weekly", startTime: "09:00", endTime: "17:00" },
    ],
    [
      "weekday out of range",
      { title: "X", recurrence: "weekly", weekdays: [0, 8], startTime: "09:00", endTime: "17:00" },
    ],
    [
      "monthly without a day",
      { title: "X", recurrence: "monthly", startTime: "09:00", endTime: "17:00" },
    ],
    [
      "one-off without a date",
      { title: "X", recurrence: "none", startTime: "09:00", endTime: "17:00" },
    ],
    [
      "end before start",
      { title: "X", recurrence: "weekly", weekdays: [1], startTime: "17:00", endTime: "09:00" },
    ],
    [
      "blank title",
      { title: "   ", recurrence: "weekly", weekdays: [1], startTime: "09:00", endTime: "17:00" },
    ],
  ])("rejects %s", async (_case, json) => {
    expect((await postEvent(json)).status).toBe(400);
  });
});

describe("listing, updating, deleting", () => {
  it("lists rules ordered by title", async () => {
    await seedEvent({
      title: "Gym",
      recurrence: "weekly",
      weekdays: [1],
      startTime: "18:00",
      endTime: "19:00",
    });
    await seedEvent({
      title: "Work",
      recurrence: "weekly",
      weekdays: [1],
      startTime: "09:00",
      endTime: "17:00",
    });
    const rows = await parseResponse(api.calendar.events.$get());
    expect(rows.map((row) => row.title)).toEqual(["Gym", "Work"]);
  });

  it("replaces a rule on patch, nulling the pattern fields that don't apply", async () => {
    const created = await seedEvent({
      title: "Gym",
      recurrence: "weekly",
      weekdays: [1],
      startTime: "18:00",
      endTime: "19:00",
    });
    const row = await parseResponse(
      api.calendar.events[":id"].$patch({
        param: { id: String(created.id) },
        json: {
          title: "Gym",
          recurrence: "monthly",
          dayOfMonth: 15,
          startTime: "18:00",
          endTime: "19:30",
        },
      }),
    );
    expect(row).toMatchObject({
      recurrence: "monthly",
      dayOfMonth: 15,
      endTime: "19:30:00",
      weekdays: null,
      date: null,
    });
  });

  it("404s on a missing rule", async () => {
    const patch = await api.calendar.events[":id"].$patch({
      param: { id: "999" },
      json: {
        title: "X",
        recurrence: "weekly",
        weekdays: [1],
        startTime: "09:00",
        endTime: "17:00",
      },
    });
    expect(patch.status).toBe(404);
    expect((await api.calendar.events[":id"].$delete({ param: { id: "999" } })).status).toBe(404);
  });

  it("deletes", async () => {
    const row = await seedEvent({
      title: "Gym",
      recurrence: "weekly",
      weekdays: [1],
      startTime: "18:00",
      endTime: "19:00",
    });
    expect(
      (await api.calendar.events[":id"].$delete({ param: { id: String(row.id) } })).status,
    ).toBe(204);
  });
});

describe("occurrences", () => {
  it("expands weekly, monthly and one-off rules over a range", async () => {
    await seedEvent({
      title: "Work",
      recurrence: "weekly",
      weekdays: [1, 2, 3, 4, 5],
      startTime: "09:00",
      endTime: "17:00",
    });
    await seedEvent({
      title: "Gym",
      recurrence: "weekly",
      weekdays: [1, 2, 3, 4, 5],
      startTime: "18:00",
      endTime: "19:00",
    });
    await seedEvent({
      title: "Rent",
      recurrence: "monthly",
      dayOfMonth: 31,
      startTime: "10:00",
      endTime: "10:30",
    });
    const occurrences = await parseResponse(
      api.calendar.occurrences.$get({ query: { from: "2026-12-01", to: "2026-12-31" } }),
    );
    // December 2026 has 23 weekdays; Rent lands on the 31st.
    expect(occurrences).toHaveLength(23 * 2 + 1);
    // 2026-12-05 is a Saturday.
    expect(occurrences.some((o) => o.date === "2026-12-05")).toBe(false);
    // The 31st is a Thursday and Rent's day: ordered by start time (09:00, 10:00, 18:00).
    expect(occurrences.filter((o) => o.date === "2026-12-31").map((o) => o.title)).toEqual([
      "Work",
      "Rent",
      "Gym",
    ]);
  });

  it("rejects a backwards or oversized range", async () => {
    const backwards = await api.calendar.occurrences.$get({
      query: { from: "2026-12-31", to: "2026-12-01" },
    });
    expect(backwards.status).toBe(400);
    const oversized = await api.calendar.occurrences.$get({
      query: { from: "2026-01-01", to: "2027-06-01" },
    });
    expect(oversized.status).toBe(400);
  });
});
