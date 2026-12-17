import { eq } from "drizzle-orm";
import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { db } from "../db/client";
import { members } from "../db/schema/core";
import { resetDb } from "../test/reset-db";

const { api } = testClient(app);
const tasks = api.tasks;
const list = () => parseResponse(tasks.$get());
const memberInput = { name: "Alex", color: "teal" } as const;
const task = { title: "Water plants", assigneeId: null, status: "not_started" } as const;
const create = (fields: Partial<Parameters<typeof tasks.$post>[0]["json"]> = {}) =>
  parseResponse(tasks.$post({ json: { ...task, ...fields } }));

beforeEach(resetDb);

describe("tasks", () => {
  it("orders by due date, breaking ties by id and leaving undated tasks last", async () => {
    await create({ title: "Later" });
    await create({ title: "Friday", dueOn: "2026-12-18" });
    await create({ title: "First", startsOn: "2026-12-15", dueOn: "2026-12-15" });
    await create({ title: "Second", dueOn: "2026-12-15" });
    expect((await list()).map((row) => row.title)).toEqual(["First", "Second", "Friday", "Later"]);
  });

  it("preserves all details on a status move and clears optional fields on full edit", async () => {
    const member = await parseResponse(api.members.$post({ json: memberInput }));
    const details = {
      description: "Check the soil first",
      startsOn: "2026-12-15",
      dueOn: "2026-12-18",
      assigneeId: member.id,
    };
    const { id } = await create(details);
    const param = { id: String(id) };
    await parseResponse(tasks[":id"].$patch({ param, json: { status: "in_progress" } }));
    expect(await list()).toEqual([{ ...task, ...details, id, status: "in_progress" }]);

    await parseResponse(
      tasks[":id"].$patch({ param, json: { ...task, title: "  Repot  ", description: "  " } }),
    );
    expect(await list()).toEqual([
      { ...task, id, title: "Repot", description: null, startsOn: null, dueOn: null },
    ]);
  });

  it("rejects reversed dates without treating the edit as a status move", async () => {
    const json = { ...task, status: "done" as const, startsOn: "2026-12-16", dueOn: "2026-12-15" };
    const res = await tasks.$post({ json });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: expect.stringMatching(/due date/i) });
    const row = await create();
    const edit = await tasks[":id"].$patch({ param: { id: String(row.id) }, json });
    expect(edit.status).toBe(400);
    expect(await list()).toEqual([row]);
  });

  it.each([
    { title: "  " },
    { title: "a".repeat(121) },
    { description: "a".repeat(2001) },
    { dueOn: "2026-02-29" },
  ])("rejects invalid task details: %#", async (fields) => {
    expect((await tasks.$post({ json: { ...task, ...fields } })).status).toBe(400);
  });

  it("rejects a missing assignee on creation and edit without changing the board", async () => {
    const json = { ...task, assigneeId: 999 };
    const res = await tasks.$post({ json });
    expect(res.status).toBe(422);
    expect(await res.json()).toMatchObject({ error: expect.stringMatching(/member/i) });
    const row = await create();
    const edit = await tasks[":id"].$patch({ param: { id: String(row.id) }, json });
    expect(edit.status).toBe(422);
    expect(await list()).toEqual([row]);
  });

  it("unassigns rather than losing a task when its member is removed", async () => {
    const member = await parseResponse(api.members.$post({ json: memberInput }));
    const row = await create({ assigneeId: member.id });
    await db.delete(members).where(eq(members.id, member.id));
    expect(await list()).toEqual([{ ...row, assigneeId: null }]);
  });

  it("removes only the selected task and reports stale moves and deletes", async () => {
    const keep = await create();
    const { id } = await create();
    const param = { id: String(id) };
    expect((await tasks[":id"].$delete({ param })).status).toBe(204);
    expect((await tasks[":id"].$patch({ param, json: { status: "done" } })).status).toBe(404);
    expect((await tasks[":id"].$delete({ param })).status).toBe(404);
    expect(await list()).toEqual([keep]);
  });
});
