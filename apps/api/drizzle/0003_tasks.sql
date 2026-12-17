CREATE SCHEMA "tasks";
--> statement-breakpoint
CREATE TYPE "tasks"."status" AS ENUM('not_started', 'in_progress', 'done');--> statement-breakpoint
CREATE TABLE "tasks"."tasks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tasks"."tasks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"description" text,
	"starts_on" date,
	"due_on" date,
	"assignee_id" integer,
	"status" "tasks"."status" NOT NULL,
	CONSTRAINT "tasks_date_range" CHECK (due_on >= starts_on)
);
--> statement-breakpoint
ALTER TABLE "tasks"."tasks" ADD CONSTRAINT "tasks_assignee_id_members_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "core"."members"("id") ON DELETE set null ON UPDATE no action;