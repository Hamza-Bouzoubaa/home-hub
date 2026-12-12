import { and, desc, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { members, notes } from "../db/schema/core";
import { idParam, validate } from "../lib/validate";

const newNote = z.object({
  authorId: z.number().int().positive(),
  body: z.string().trim().min(1).max(280),
});

const noteFields = {
  id: notes.id,
  authorId: notes.authorId,
  body: notes.body,
  createdAt: notes.createdAt,
};

export const noteRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db
      .select(noteFields)
      .from(notes)
      .where(isNull(notes.doneAt))
      .orderBy(desc(notes.createdAt), desc(notes.id));
    return c.json(rows);
  })
  .post("/", validate("json", newNote), async (c) => {
    const note = c.req.valid("json");
    if (!(await db.$count(members, eq(members.id, note.authorId)))) {
      return c.json({ error: "Choose who you are before leaving a note" }, 422);
    }
    const [row] = await db.insert(notes).values(note).returning(noteFields);
    return c.json(row, 201);
  })
  .patch("/:id/done", validate("param", idParam), async (c) => {
    const [row] = await db
      .update(notes)
      .set({ doneAt: new Date() })
      .where(and(eq(notes.id, c.req.valid("param").id), isNull(notes.doneAt)))
      .returning(noteFields);
    // Already done (by the other person, say) counts as not found: it is gone from the board.
    if (!row) return c.json({ error: "Note not found" }, 404);
    return c.json(row);
  });
