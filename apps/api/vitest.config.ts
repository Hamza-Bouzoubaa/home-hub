import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const envFile = fileURLToPath(new URL("../../.env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

// Tests run against their own database so they never touch real data.
// TEST_DB_NAME lets parallel runs use separate databases.
if (process.env.DATABASE_URL) {
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = `/${process.env.TEST_DB_NAME ?? "home_hub_test"}`;
  process.env.DATABASE_URL = url.href;
}

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    globalSetup: ["src/test/global-setup.ts"],
    // Tests share one database and reset it between cases, so files must not run in parallel.
    fileParallelism: false,
  },
});
