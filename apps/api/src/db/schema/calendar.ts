import { sql } from "drizzle-orm";
import { check, date, integer, pgSchema, text, time, timestamp } from "drizzle-orm/pg-core";
import { members } from "./core";

/** Household calendar: recurring things like work hours and the gym. */
export const calendar = pgSchema("calendar");

/** How an event repeats. "none" is a one-off on its `date`. */
export const recurrence = calendar.enum("recurrence", ["none", "weekly", "monthly"]);

/**
 * One row per event *rule*; dated occurrences are computed on read (like budget numbers).
 *
 * - "none":    happens once, on `date`.
 * - "weekly":  happens on each day in `weekdays` (ISO: 1 = Monday … 7 = Sunday).
 * - "monthly": happens on `dayOfMonth` of every month; months without that day clamp to the
 *   last day (day 31 becomes Feb 28, or Feb 29 in a leap year).
 */
export const events = calendar.table(
  "events",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    title: text().notNull(),
    memo: text(),
    /** null = whole household; set = the member it belongs to. */
    ownerId: integer().references(() => members.id, { onDelete: "set null" }),
    recurrence: recurrence().notNull().default("none"),
    /** The one-off day, when recurrence = "none". */
    date: date(),
    /** The weekdays it repeats on, when recurrence = "weekly". Work 9–5 is [1,2,3,4,5]. */
    weekdays: integer().array(),
    /** Day of the month (1–31), when recurrence = "monthly". */
    dayOfMonth: integer(),
    startTime: time().notNull(),
    endTime: time().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  () => [
    check("events_time_range", sql`start_time < end_time`),
    check("events_none_has_date", sql`recurrence <> 'none' or date is not null`),
    check(
      "events_weekly_has_weekdays",
      sql`recurrence <> 'weekly' or (weekdays is not null and cardinality(weekdays) > 0)`,
    ),
    check(
      "events_weekly_weekdays_valid",
      sql`recurrence <> 'weekly' or weekdays <@ '{1,2,3,4,5,6,7}'::integer[]`,
    ),
    check(
      "events_monthly_has_day",
      sql`recurrence <> 'monthly' or (day_of_month is not null and day_of_month between 1 and 31)`,
    ),
  ],
);
