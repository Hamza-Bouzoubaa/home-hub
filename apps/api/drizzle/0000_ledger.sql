CREATE SCHEMA "budget";
--> statement-breakpoint
CREATE SCHEMA "core";
--> statement-breakpoint
CREATE TYPE "budget"."account_type" AS ENUM('chequing', 'savings', 'credit_card', 'loan', 'tfsa', 'fhsa', 'rrsp', 'non_registered', 'crypto', 'asset');--> statement-breakpoint
CREATE TYPE "budget"."category_kind" AS ENUM('regular', 'ready_to_assign', 'credit_card_payment');--> statement-breakpoint
CREATE TYPE "budget"."target_type" AS ENUM('monthly', 'yearly', 'by_date');--> statement-breakpoint
CREATE TYPE "budget"."transaction_kind" AS ENUM('normal', 'opening_balance', 'adjustment');--> statement-breakpoint
CREATE TYPE "budget"."transaction_status" AS ENUM('uncleared', 'cleared', 'reconciled');--> statement-breakpoint
CREATE TABLE "budget"."accounts" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "budget"."accounts_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"type" "budget"."account_type" NOT NULL,
	"owner_id" integer,
	"institution" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"closed_on" date
);
--> statement-breakpoint
CREATE TABLE "budget"."assignments" (
	"category_id" integer NOT NULL,
	"month" date NOT NULL,
	"amount" bigint NOT NULL,
	CONSTRAINT "assignments_category_id_month_pk" PRIMARY KEY("category_id","month"),
	CONSTRAINT "assignments_month_is_first_day" CHECK (extract(day from month) = 1)
);
--> statement-breakpoint
CREATE TABLE "budget"."categories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "budget"."categories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"group_id" integer,
	"name" text NOT NULL,
	"kind" "budget"."category_kind" DEFAULT 'regular' NOT NULL,
	"card_account_id" integer,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	"target_type" "budget"."target_type",
	"target_amount" bigint,
	"target_date" date,
	CONSTRAINT "categories_card_account_id_unique" UNIQUE("card_account_id"),
	CONSTRAINT "categories_group_required" CHECK (kind = 'ready_to_assign' or group_id is not null),
	CONSTRAINT "categories_card_only_on_card_payment" CHECK ((kind = 'credit_card_payment') = (card_account_id is not null)),
	CONSTRAINT "categories_target_has_amount" CHECK ((target_type is null) = (target_amount is null)),
	CONSTRAINT "categories_target_has_date" CHECK (target_type not in ('yearly', 'by_date') or target_date is not null)
);
--> statement-breakpoint
CREATE TABLE "budget"."category_groups" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "budget"."category_groups_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "budget"."payees" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "budget"."payees_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"default_category_id" integer,
	CONSTRAINT "payees_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "budget"."transaction_lines" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "budget"."transaction_lines_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"transaction_id" integer NOT NULL,
	"category_id" integer,
	"amount" bigint NOT NULL,
	"memo" text,
	CONSTRAINT "transaction_lines_amount_not_zero" CHECK (amount <> 0)
);
--> statement-breakpoint
CREATE TABLE "budget"."transactions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "budget"."transactions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"account_id" integer NOT NULL,
	"date" date NOT NULL,
	"amount" bigint NOT NULL,
	"payee_id" integer,
	"memo" text,
	"status" "budget"."transaction_status" DEFAULT 'uncleared' NOT NULL,
	"transfer_id" integer,
	"kind" "budget"."transaction_kind" DEFAULT 'normal' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "core"."members" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "core"."members_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "budget"."accounts" ADD CONSTRAINT "accounts_owner_id_members_id_fk" FOREIGN KEY ("owner_id") REFERENCES "core"."members"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."assignments" ADD CONSTRAINT "assignments_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "budget"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."categories" ADD CONSTRAINT "categories_group_id_category_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "budget"."category_groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."categories" ADD CONSTRAINT "categories_card_account_id_accounts_id_fk" FOREIGN KEY ("card_account_id") REFERENCES "budget"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."payees" ADD CONSTRAINT "payees_default_category_id_categories_id_fk" FOREIGN KEY ("default_category_id") REFERENCES "budget"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."transaction_lines" ADD CONSTRAINT "transaction_lines_transaction_id_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "budget"."transactions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."transaction_lines" ADD CONSTRAINT "transaction_lines_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "budget"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."transactions" ADD CONSTRAINT "transactions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "budget"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."transactions" ADD CONSTRAINT "transactions_payee_id_payees_id_fk" FOREIGN KEY ("payee_id") REFERENCES "budget"."payees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget"."transactions" ADD CONSTRAINT "transactions_transfer_id_transactions_id_fk" FOREIGN KEY ("transfer_id") REFERENCES "budget"."transactions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "categories_one_ready_to_assign" ON "budget"."categories" USING btree (kind) WHERE kind = 'ready_to_assign';--> statement-breakpoint
CREATE INDEX "transaction_lines_transaction_idx" ON "budget"."transaction_lines" USING btree ("transaction_id");--> statement-breakpoint
CREATE INDEX "transaction_lines_category_idx" ON "budget"."transaction_lines" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "transactions_account_date_idx" ON "budget"."transactions" USING btree ("account_id","date");