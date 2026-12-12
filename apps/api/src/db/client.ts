import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env at the repo root.");
}

// One pool per process: connections are opened once and reused across requests.
const pool = new Pool({
  connectionString,
  // Fail fast when Postgres is down instead of waiting on the OS TCP timeout.
  connectionTimeoutMillis: 2_000,
});

// An idle pooled connection dropped by the server (Postgres restart or stop) emits
// 'error' on the pool. Unhandled, that crashes the whole API process.
pool.on("error", (err) => {
  console.error("Postgres pool: idle connection lost:", err.message);
});

// snake_case: TypeScript uses camelCase keys (ownerId), Postgres gets snake_case columns (owner_id).
export const db = drizzle({ client: pool, casing: "snake_case" });
