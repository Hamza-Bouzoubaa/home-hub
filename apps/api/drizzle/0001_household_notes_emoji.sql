CREATE TYPE "core"."color" AS ENUM('teal', 'emerald', 'sky', 'blue', 'indigo', 'violet', 'pink', 'rose', 'orange', 'amber');--> statement-breakpoint
CREATE TABLE "core"."household" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" text,
	"cover_image" text,
	"accent" "core"."color" DEFAULT 'teal' NOT NULL,
	CONSTRAINT "household_single_row" CHECK (id = 1)
);
--> statement-breakpoint
CREATE TABLE "core"."notes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "core"."notes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"author_id" integer NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"done_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "budget"."categories" ADD COLUMN "emoji" text;--> statement-breakpoint
ALTER TABLE "core"."members" ADD COLUMN "color" "core"."color" DEFAULT 'blue' NOT NULL;--> statement-breakpoint
ALTER TABLE "core"."notes" ADD CONSTRAINT "notes_author_id_members_id_fk" FOREIGN KEY ("author_id") REFERENCES "core"."members"("id") ON DELETE no action ON UPDATE no action;