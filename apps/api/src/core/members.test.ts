import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app";
import { resetDb } from "../test/reset-db";

const { api } = testClient(app);

beforeEach(resetDb);

describe("members", () => {
  it("adds, renames and lists people", async () => {
    const { id } = await parseResponse(
      api.members.$post({ json: { name: "Alex", color: "teal" } }),
    );

    await api.members[":id"].$patch({ param: { id: String(id) }, json: { name: "Hamz" } });

    expect(await (await api.members.$get()).json()).toEqual([{ id, name: "Hamz", color: "teal" }]);
  });

  it("rejects an unknown colour with a readable error", async () => {
    // @ts-expect-error: the typed client already refuses unknown colours; the API must too.
    const res = await api.members.$post({ json: { name: "Alex", color: "plaid" } });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: expect.stringMatching(/color/) });
  });
});

describe("household", () => {
  it("starts unnamed with the default accent, then saves changes", async () => {
    expect(await (await api.household.$get()).json()).toMatchObject({
      name: null,
      accent: "teal",
      coverImage: null,
    });

    await api.household.$patch({ json: { name: "Maple House" } });

    expect(await (await api.household.$get()).json()).toMatchObject({
      name: "Maple House",
      accent: "teal",
    });
  });
});
