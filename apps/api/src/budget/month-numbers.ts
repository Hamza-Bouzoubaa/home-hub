import { sql } from "drizzle-orm";
import { db } from "../db/client";
import { accountType } from "../db/schema/budget";
import { isOnBudget } from "./account-types";
import { firstDay } from "./month";

export type CategoryNumbers = { assigned: number; activity: number; available: number };

const onBudgetTypes = sql.join(
  accountType.enumValues.filter(isOnBudget).map((type) => sql`${type}`),
  sql`, `,
);

/**
 * Assigned and activity in `month` ("YYYY-MM"), and available at its end, per category.
 * Categories that never had money are missing from the map: all their numbers are zero.
 */
export async function categoryNumbers(month: string) {
  const start = firstDay(month);
  const { rows } = await db.execute<{
    category_id: number;
    assigned: string;
    activity: string;
    available: string;
  }>(sql`
    with movements as (
      select l.category_id, t.date, l.amount
      from budget.transaction_lines l
      join budget.transactions t on t.id = l.transaction_id
      where l.category_id is not null
      union all
      -- Card spending in a regular category moves the money into the card's payment category,
      -- so the bill is already covered...
      select p.id, t.date, -l.amount
      from budget.categories p
      join budget.transactions t on t.account_id = p.card_account_id
      join budget.transaction_lines l on l.transaction_id = t.id
      join budget.categories spent on spent.id = l.category_id and spent.kind = 'regular'
      union all
      -- ...and paying the card from an on-budget account takes it back out.
      select p.id, t.date, -t.amount
      from budget.categories p
      join budget.transactions t on t.account_id = p.card_account_id and t.amount > 0
      join budget.transactions source on source.id = t.transfer_id
      join budget.accounts a on a.id = source.account_id and a.type in (${onBudgetTypes})
    ),
    activity as (
      select category_id,
        coalesce(sum(amount) filter (where date >= ${start}::date), 0) as in_month,
        sum(amount) as to_date
      from movements
      where date < ${start}::date + interval '1 month'
      group by category_id
    ),
    assigned as (
      select category_id,
        coalesce(sum(amount) filter (where month = ${start}::date), 0) as in_month,
        sum(amount) as to_date
      from budget.assignments
      where month <= ${start}::date
      group by category_id
    )
    -- Leftovers and overspending both roll over: available sums everything up to this month.
    select coalesce(a.category_id, s.category_id) as category_id,
      coalesce(s.in_month, 0) as assigned,
      coalesce(a.in_month, 0) as activity,
      coalesce(s.to_date, 0) + coalesce(a.to_date, 0) as available
    from activity a
    full join assigned s on s.category_id = a.category_id
  `);
  // Postgres sums bigints into numerics, which arrive as strings.
  return new Map<number, CategoryNumbers>(
    rows.map((row) => [
      row.category_id,
      {
        assigned: Number(row.assigned),
        activity: Number(row.activity),
        available: Number(row.available),
      },
    ]),
  );
}

/** Every assignment ever, future months included: money promised to a later month is taken. */
export async function totalAssigned() {
  const { rows } = await db.execute<{ total: string }>(
    sql`select coalesce(sum(amount), 0) as total from budget.assignments`,
  );
  return Number(rows[0]?.total ?? 0);
}
