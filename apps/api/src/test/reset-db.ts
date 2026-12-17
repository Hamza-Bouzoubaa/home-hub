import { sql } from "drizzle-orm";
import { db } from "../db/client";

/** Empties every table in the app's schemas. Call in `beforeEach` of tests that touch data. */
export async function resetDb() {
  const { rows } = await db.execute<{ tables: string }>(sql`
    select string_agg(format('%I.%I', schemaname, tablename), ', ') as tables
    from pg_tables where schemaname in ('core', 'budget', 'calendar', 'tasks')
  `);
  await db.execute(sql.raw(`truncate ${rows[0]?.tables} restart identity cascade`));
}
