import { readdirSync, rmSync } from "node:fs";
import { parseResponse } from "hono/client";
import { testClient } from "hono/testing";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../app";
import { resetDb } from "../test/reset-db";

// vi.hoisted runs before the static imports exist, hence its own dynamic imports. It points the
// API at a throwaway folder for test photos.
const uploadsDir = await vi.hoisted(async () => {
  const { mkdtemp } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  process.env.UPLOADS_DIR = await mkdtemp(`${tmpdir()}/home-hub-uploads-`);
  return process.env.UPLOADS_DIR;
});

const { api } = testClient(app);

beforeEach(resetDb);
afterAll(() => rmSync(uploadsDir, { recursive: true, force: true }));

const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

function photo(type: string, bytes: Uint8Array<ArrayBuffer> = pngBytes) {
  return new File([bytes], "cover", { type });
}

describe("cover photo", () => {
  it("serves back the uploaded photo with its type", async () => {
    await parseResponse(api.household.cover.$post({ form: { file: photo("image/png") } }));

    const res = await api.household.cover.$get();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(pngBytes);
  });

  it("replaces the previous photo and deletes its file", async () => {
    const first = await parseResponse(
      api.household.cover.$post({ form: { file: photo("image/png") } }),
    );
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 9]);

    const second = await parseResponse(
      api.household.cover.$post({ form: { file: photo("image/jpeg", jpeg) } }),
    );

    const files = readdirSync(uploadsDir);
    expect(files).toContain(second.coverImage);
    expect(files).not.toContain(first.coverImage);
    const res = await api.household.cover.$get();
    expect(res.headers.get("content-type")).toBe("image/jpeg");
  });

  it("rejects files that aren't JPEG, PNG or WebP with a readable error", async () => {
    const res = await api.household.cover.$post({ form: { file: photo("image/gif") } });

    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: "Photos must be JPEG, PNG or WebP" });
  });

  it("rejects photos over 10 MB", async () => {
    const big = new Uint8Array(10 * 1024 * 1024 + 1);

    const res = await api.household.cover.$post({ form: { file: photo("image/jpeg", big) } });

    expect(res.status).toBe(422);
  });

  it("removes the photo, back to the drawn placeholder", async () => {
    await parseResponse(api.household.cover.$post({ form: { file: photo("image/webp") } }));

    const household = await parseResponse(api.household.cover.$delete());

    expect(household.coverImage).toBeNull();
    expect((await api.household.cover.$get()).status).toBe(404);
  });
});
