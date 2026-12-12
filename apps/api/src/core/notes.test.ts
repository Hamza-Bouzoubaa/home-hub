import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { resetDb } from "../test/reset-db";

const { api } = testClient(app);

beforeEach(resetDb);

async function addMember(name: string) {
  return parseResponse(api.members.$post({ json: { name, color: "blue" } }));
}

describe("notes", () => {
  it("lists posted notes newest first, signed by their author", async () => {
    const alex = await addMember("Alex");
    const sam = await addMember("Sam");
    await api.notes.$post({ json: { authorId: alex.id, body: "Landlord comes Saturday" } });
    await api.notes.$post({ json: { authorId: sam.id, body: "  Movie night Friday?  " } });

    const list = await parseResponse(api.notes.$get());

    expect(list.map(({ authorId, body }) => ({ authorId, body }))).toEqual([
      { authorId: sam.id, body: "Movie night Friday?" },
      { authorId: alex.id, body: "Landlord comes Saturday" },
    ]);
  });

  it("rejects a note longer than 280 characters", async () => {
    const alex = await addMember("Alex");

    const res = await api.notes.$post({ json: { authorId: alex.id, body: "x".repeat(281) } });

    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: expect.stringMatching(/body/) });
  });

  it("rejects a note from someone who isn't in the household", async () => {
    const res = await api.notes.$post({ json: { authorId: 99, body: "Hello" } });

    expect(res.status).toBe(422);
  });

  it("drops a note from the list once it is marked done", async () => {
    const alex = await addMember("Alex");
    const note = await parseResponse(
      api.notes.$post({ json: { authorId: alex.id, body: "Buy milk" } }),
    );

    await api.notes[":id"].done.$patch({ param: { id: String(note.id) } });

    expect(await parseResponse(api.notes.$get())).toEqual([]);
    const again = await api.notes[":id"].done.$patch({ param: { id: String(note.id) } });
    expect(again.status).toBe(404);
  });
});
