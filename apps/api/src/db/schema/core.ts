import { sql } from "drizzle-orm";
import { check, integer, pgSchema, text, timestamp } from "drizzle-orm/pg-core";

/** Shared by every hub tool. */
export const core = pgSchema("core");

/** Palette for people and the household accent. The web maps each name to Tailwind colours. */
export const color = core.enum("color", [
  "teal",
  "emerald",
  "sky",
  "blue",
  "indigo",
  "violet",
  "pink",
  "rose",
  "orange",
  "amber",
]);

/** The people in the household. Logins attach here later. */
export const members = core.table("members", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  color: color().notNull().default("blue"),
});

/** Household settings: exactly one row (id = 1), shared by everyone. */
export const household = core.table(
  "household",
  {
    id: integer().primaryKey().default(1),
    /** null = not set up yet (first run). */
    name: text(),
    /** File name in the uploads folder; null = the drawn placeholder. */
    coverImage: text(),
    accent: color().notNull().default("teal"),
  },
  () => [check("household_single_row", sql`id = 1`)],
);

/** Short messages between household members, shown on Home until marked done. */
export const notes = core.table("notes", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  authorId: integer()
    .notNull()
    .references(() => members.id),
  body: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  doneAt: timestamp({ withTimezone: true }),
});
