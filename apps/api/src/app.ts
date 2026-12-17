import { Hono } from "hono";
import { accountRoutes } from "./budget/accounts";
import { assignmentRoutes } from "./budget/assignments";
import { categoryRoutes } from "./budget/categories";
import { categoryGroupRoutes } from "./budget/category-groups";
import { monthRoutes } from "./budget/months";
import { payeeRoutes } from "./budget/payees";
import { transactionRoutes } from "./budget/transactions";
import { eventRoutes } from "./calendar/events";
import { occurrenceRoutes } from "./calendar/occurrences";
import { householdRoutes } from "./core/household";
import { memberRoutes } from "./core/members";
import { noteRoutes } from "./core/notes";
import type { color } from "./db/schema/core";
import { health } from "./system/health";
import { taskRoutes } from "./tasks/tasks";

// Keep mounting routes in one chain: the chained type is what gives the web app its typed client.
export const app = new Hono()
  .basePath("/api")
  .route("/health", health)
  .route("/household", householdRoutes)
  .route("/members", memberRoutes)
  .route("/notes", noteRoutes)
  .route("/budget/categories", categoryRoutes)
  .route("/budget/category-groups", categoryGroupRoutes)
  .route("/budget/months", monthRoutes)
  .route("/budget/assignments", assignmentRoutes)
  .route("/budget/accounts", accountRoutes)
  .route("/budget/transactions", transactionRoutes)
  .route("/budget/payees", payeeRoutes)
  .route("/calendar/events", eventRoutes)
  .route("/calendar/occurrences", occurrenceRoutes)
  .route("/tasks", taskRoutes);

export type AppType = typeof app;
export type Color = (typeof color.enumValues)[number];
