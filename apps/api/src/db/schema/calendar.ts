import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  integer,
  pgSchema,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
} from "drizzle-orm/pg-core";
import { members } from "./core";

/** Household calendar: one-offs, work hours, the gym, birthdays. */
export const calendar = pgSchema("calendar");

/** How an event repeats. "none" is a one-off on `startsOn`. */
export const recurrence = calendar.enum("recurrence", ["none", "weekly", "monthly", "yearly"]);

/**
 * One row per event *rule*; dated occurrences are computed on read (like budget numbers).
 *
 * - "none":    once, on `startsOn`.
 * - "weekly":  on each day in `weekdays` (ISO: 1 = Monday … 7 = Sunday).
 * - "monthly": on the day of the month of `startsOn`; shorter months use their last day.
 * - "yearly":  on the month and day of `startsOn`; Feb 29 falls on Feb 28 in other years.
 *
 * Repeats run from `startsOn` through `until` (open-ended when null).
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
    startsOn: date().notNull(),
    /** Last day a repeating event can happen; null = no end. */
    until: date(),
    /** The weekdays it repeats on, when recurrence = "weekly". Work Mon–Fri is [1,2,3,4,5]. */
    weekdays: integer().array(),
    allDay: boolean().notNull().default(false),
    /** Wall-clock times on the same day; both null for all-day events. */
    startTime: time(),
    endTime: time(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  () => [
    check(
      "events_times_match_all_day",
      sql`all_day = (start_time is null) and all_day = (end_time is null)`,
    ),
    check("events_time_range", sql`start_time < end_time`),
    check("events_until_after_start", sql`until >= starts_on`),
    check("events_once_has_no_until", sql`recurrence <> 'none' or until is null`),
    check(
      "events_weekly_has_weekdays",
      sql`(recurrence = 'weekly') = (weekdays is not null) and (weekdays is null or (cardinality(weekdays) > 0 and weekdays <@ '{1,2,3,4,5,6,7}'::integer[]))`,
    ),
  ],
);

export const checkInStatus = calendar.enum("check_in_status", ["done", "skipped"]);

/** What happened on one occurrence of an event: did it happen, how it felt, a note. */
export const checkIns = calendar.table(
  "check_ins",
  {
    eventId: integer()
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    /** The occurrence's day. */
    date: date().notNull(),
    status: checkInStatus(),
    /** 1 (awful) … 5 (great). */
    feeling: smallint(),
    note: text(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.eventId, t.date] }),
    check("check_ins_feeling_range", sql`feeling between 1 and 5`),
    check(
      "check_ins_not_empty",
      sql`status is not null or feeling is not null or note is not null`,
    ),
  ],
);
