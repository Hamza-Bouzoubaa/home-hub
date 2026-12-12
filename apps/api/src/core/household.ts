import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { color, household } from "../db/schema/core";
import { validate } from "../lib/validate";

const uploadsDir =
  process.env.UPLOADS_DIR ?? fileURLToPath(new URL("../../uploads", import.meta.url));

const maxCoverBytes = 10 * 1024 * 1024;

// The file extension records the type, so serving needs no extra column.
const coverTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const contentTypes = Object.fromEntries(
  Object.entries(coverTypes).map(([type, extension]) => [extension, type]),
);

const patchHousehold = z.object({
  name: z.string().trim().min(1).max(40).optional(),
  accent: z.enum(color.enumValues).optional(),
});

const coverUpload = z.object({ file: z.instanceof(File, { error: "Choose a photo to upload" }) });

/** Writes to the single settings row, creating it if this is the first write. */
async function saveHousehold(patch: Partial<typeof household.$inferInsert>) {
  const [row] = await db
    .insert(household)
    .values({ id: 1, ...patch })
    .onConflictDoUpdate({ target: household.id, set: patch })
    .returning();
  return row;
}

async function currentCover() {
  const [row] = await db.select({ coverImage: household.coverImage }).from(household);
  return row?.coverImage ?? null;
}

export const householdRoutes = new Hono()
  .get("/", async (c) => {
    // The single settings row is created on first read.
    await db.insert(household).values({ id: 1 }).onConflictDoNothing();
    const [row] = await db.select().from(household);
    return c.json(row);
  })
  .patch("/", validate("json", patchHousehold), async (c) => {
    return c.json(await saveHousehold(c.req.valid("json")));
  })
  .get("/cover", async (c) => {
    const fileName = await currentCover();
    if (!fileName) return c.json({ error: "No cover photo" }, 404);
    const bytes = await readFile(join(uploadsDir, fileName));
    return c.body(bytes, 200, { "Content-Type": contentTypes[extname(fileName)] ?? "" });
  })
  .post("/cover", validate("form", coverUpload), async (c) => {
    const { file } = c.req.valid("form");
    const extension = coverTypes[file.type];
    if (!extension) return c.json({ error: "Photos must be JPEG, PNG or WebP" }, 422);
    if (file.size > maxCoverBytes) return c.json({ error: "Photos must be 10 MB or smaller" }, 422);

    const previous = await currentCover();
    // A new name per upload, so browsers never show a cached old photo.
    const fileName = `cover-${randomUUID()}${extension}`;
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(join(uploadsDir, fileName), new Uint8Array(await file.arrayBuffer()));
    const row = await saveHousehold({ coverImage: fileName });
    if (previous) await rm(join(uploadsDir, previous), { force: true });
    return c.json(row);
  })
  .delete("/cover", async (c) => {
    const previous = await currentCover();
    const row = await saveHousehold({ coverImage: null });
    if (previous) await rm(join(uploadsDir, previous), { force: true });
    return c.json(row);
  });
