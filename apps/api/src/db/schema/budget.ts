import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { members } from "./core";

// Design: docs/design/ledger.html
export const budget = pgSchema("budget");

const id = () => integer().primaryKey().generatedAlwaysAsIdentity();
/** Integer cents: inflow positive, outflow negative. */
const cents = () => bigint({ mode: "number" });
const sortOrder = () => integer().notNull().default(0);

export const accountType = budget.enum("account_type", [
  "chequing",
  "savings",
  "credit_card",
  "loan",
  "tfsa",
  "fhsa",
  "rrsp",
  "non_registered",
  "crypto",
  "asset",
]);
export const transactionStatus = budget.enum("transaction_status", [
  "uncleared",
  "cleared",
  "reconciled",
]);
export const transactionKind = budget.enum("transaction_kind", [
  "normal",
  "opening_balance",
  "adjustment",
]);
export const categoryKind = budget.enum("category_kind", [
  "regular",
  "ready_to_assign",
  "credit_card_payment",
]);
export const targetType = budget.enum("target_type", ["monthly", "yearly", "by_date"]);

export const accounts = budget.table("accounts", {
  id: id(),
  name: text().notNull(),
  type: accountType().notNull(),
  /** null = joint */
  ownerId: integer().references(() => members.id),
  institution: text(),
  sortOrder: sortOrder(),
  /** null = open */
  closedOn: date(),
});

export const categoryGroups = budget.table("category_groups", {
  id: id(),
  name: text().notNull(),
  sortOrder: sortOrder(),
  hidden: boolean().notNull().default(false),
});

export const categories = budget.table(
  "categories",
  {
    id: id(),
    /** null only for Ready to Assign, which lives outside the groups. */
    groupId: integer().references(() => categoryGroups.id),
    name: text().notNull(),
    emoji: text(),
    kind: categoryKind().notNull().default("regular"),
    cardAccountId: integer()
      .unique("categories_card_account_id_unique")
      .references(() => accounts.id),
    sortOrder: sortOrder(),
    hidden: boolean().notNull().default(false),
    targetType: targetType(),
    targetAmount: cents(),
    /** yearly: next due date (repeats). by_date: the goal date. */
    targetDate: date(),
  },
  () => [
    check("categories_group_required", sql`kind = 'ready_to_assign' or group_id is not null`),
    check(
      "categories_card_only_on_card_payment",
      sql`(kind = 'credit_card_payment') = (card_account_id is not null)`,
    ),
    check("categories_target_has_amount", sql`(target_type is null) = (target_amount is null)`),
    check(
      "categories_target_has_date",
      sql`target_type not in ('yearly', 'by_date') or target_date is not null`,
    ),
    uniqueIndex("categories_one_ready_to_assign")
      .on(sql`kind`)
      .where(sql`kind = 'ready_to_assign'`),
  ],
);

export const payees = budget.table("payees", {
  id: id(),
  name: text().notNull().unique(),
  /** Prefills new transactions for this payee. */
  defaultCategoryId: integer().references(() => categories.id, { onDelete: "set null" }),
});

export const transactions = budget.table(
  "transactions",
  {
    id: id(),
    accountId: integer()
      .notNull()
      .references(() => accounts.id),
    date: date().notNull(),
    amount: cents().notNull(),
    payeeId: integer().references(() => payees.id),
    memo: text(),
    status: transactionStatus().notNull().default("uncleared"),
    /** The other half of a transfer, in the other account. */
    transferId: integer().references((): AnyPgColumn => transactions.id),
    kind: transactionKind().notNull().default("normal"),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("transactions_account_date_idx").on(t.accountId, t.date)],
);

/**
 * Where a transaction's money went, by category: one line normally, several for a split.
 * On on-budget accounts the lines add up to the transaction amount (enforced by the API).
 */
export const transactionLines = budget.table(
  "transaction_lines",
  {
    id: id(),
    transactionId: integer()
      .notNull()
      .references(() => transactions.id, { onDelete: "cascade" }),
    /** null = uncategorized, needs attention */
    categoryId: integer().references(() => categories.id),
    amount: cents().notNull(),
    memo: text(),
  },
  (t) => [
    check("transaction_lines_amount_not_zero", sql`amount <> 0`),
    index("transaction_lines_transaction_idx").on(t.transactionId),
    index("transaction_lines_category_idx").on(t.categoryId),
  ],
);

/** Money given to a category for a month. Every other budget number is computed. */
export const assignments = budget.table(
  "assignments",
  {
    categoryId: integer()
      .notNull()
      .references(() => categories.id),
    /** First day of the month. */
    month: date().notNull(),
    amount: cents().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.categoryId, t.month] }),
    check("assignments_month_is_first_day", sql`extract(day from month) = 1`),
  ],
);
