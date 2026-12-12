import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

/** Creates the test database on first run, then applies any pending migrations. */
export default async function setup() {
  const testUrl = process.env.DATABASE_URL;
  if (!testUrl)
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env at the repo root.");

  const url = new URL(testUrl);
  const dbName = url.pathname.slice(1);
  url.pathname = "/postgres";
  const admin = new Client({ connectionString: url.href });
  await admin.connect();
  const { rowCount } = await admin.query("select 1 from pg_database where datname = $1", [dbName]);
  if (!rowCount) await admin.query(`create database "${dbName}"`);
  await admin.end();

  const client = new Client({ connectionString: testUrl });
  await client.connect();
  await migrate(drizzle({ client }), { migrationsFolder: "./drizzle" });
  await client.end();
}
