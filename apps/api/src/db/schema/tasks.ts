import { sql } from "drizzle-orm";
import { check, date, integer, pgSchema, text } from "drizzle-orm/pg-core";
import { members } from "./core";

export const taskSchema = pgSchema("tasks");
export const taskStatus = taskSchema.enum("status", ["not_started", "in_progress", "done"]);

export const tasks = taskSchema.table(
  "tasks",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    title: text().notNull(),
    description: text(),
    startsOn: date(),
    dueOn: date(),
    assigneeId: integer().references(() => members.id, { onDelete: "set null" }),
    status: taskStatus().notNull(),
  },
  () => [check("tasks_date_range", sql`due_on >= starts_on`)],
);
