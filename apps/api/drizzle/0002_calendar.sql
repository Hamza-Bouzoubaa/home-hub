CREATE SCHEMA "calendar";
--> statement-breakpoint
CREATE TYPE "calendar"."recurrence" AS ENUM('none', 'weekly', 'monthly');--> statement-breakpoint
CREATE TABLE "calendar"."events" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "calendar"."events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"memo" text,
	"owner_id" integer,
	"recurrence" "calendar"."recurrence" DEFAULT 'none' NOT NULL,
	"date" date,
	"weekdays" integer[],
	"day_of_month" integer,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "events_time_range" CHECK (start_time < end_time),
	CONSTRAINT "events_none_has_date" CHECK (recurrence <> 'none' or date is not null),
	CONSTRAINT "events_weekly_has_weekdays" CHECK (recurrence <> 'weekly' or (weekdays is not null and cardinality(weekdays) > 0)),
	CONSTRAINT "events_weekly_weekdays_valid" CHECK (recurrence <> 'weekly' or weekdays <@ '{1,2,3,4,5,6,7}'::integer[]),
	CONSTRAINT "events_monthly_has_day" CHECK (recurrence <> 'monthly' or (day_of_month is not null and day_of_month between 1 and 31))
);
--> statement-breakpoint
ALTER TABLE "calendar"."events" ADD CONSTRAINT "events_owner_id_members_id_fk" FOREIGN KEY ("owner_id") REFERENCES "core"."members"("id") ON DELETE set null ON UPDATE no action;