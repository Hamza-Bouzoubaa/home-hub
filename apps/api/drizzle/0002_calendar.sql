CREATE SCHEMA "calendar";
--> statement-breakpoint
CREATE TYPE "calendar"."check_in_status" AS ENUM('done', 'skipped');--> statement-breakpoint
CREATE TYPE "calendar"."recurrence" AS ENUM('none', 'weekly', 'monthly', 'yearly');--> statement-breakpoint
CREATE TABLE "calendar"."check_ins" (
	"event_id" integer NOT NULL,
	"date" date NOT NULL,
	"status" "calendar"."check_in_status",
	"feeling" smallint,
	"note" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "check_ins_event_id_date_pk" PRIMARY KEY("event_id","date"),
	CONSTRAINT "check_ins_feeling_range" CHECK (feeling between 1 and 5),
	CONSTRAINT "check_ins_not_empty" CHECK (status is not null or feeling is not null or note is not null)
);
--> statement-breakpoint
CREATE TABLE "calendar"."events" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "calendar"."events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"memo" text,
	"owner_id" integer,
	"recurrence" "calendar"."recurrence" DEFAULT 'none' NOT NULL,
	"starts_on" date NOT NULL,
	"until" date,
	"weekdays" integer[],
	"all_day" boolean DEFAULT false NOT NULL,
	"start_time" time,
	"end_time" time,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "events_times_match_all_day" CHECK (all_day = (start_time is null) and all_day = (end_time is null)),
	CONSTRAINT "events_time_range" CHECK (start_time < end_time),
	CONSTRAINT "events_until_after_start" CHECK (until >= starts_on),
	CONSTRAINT "events_once_has_no_until" CHECK (recurrence <> 'none' or until is null),
	CONSTRAINT "events_weekly_has_weekdays" CHECK ((recurrence = 'weekly') = (weekdays is not null) and (weekdays is null or (cardinality(weekdays) > 0 and weekdays <@ '{1,2,3,4,5,6,7}'::integer[])))
);
--> statement-breakpoint
ALTER TABLE "calendar"."check_ins" ADD CONSTRAINT "check_ins_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "calendar"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calendar"."events" ADD CONSTRAINT "events_owner_id_members_id_fk" FOREIGN KEY ("owner_id") REFERENCES "core"."members"("id") ON DELETE set null ON UPDATE no action;