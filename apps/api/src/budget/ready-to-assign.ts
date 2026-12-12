import { eq } from "drizzle-orm";
import type { db } from "../db/client";
import { categories } from "../db/schema/budget";

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** The one Ready to Assign category, where income and on-budget opening balances go. */
export async function readyToAssignId(tx: Tx) {
  const [row] = await tx
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.kind, "ready_to_assign"));
  // The seed creates it; a budget without it can't record income at all.
  if (!row) throw new Error("Ready to Assign category is missing. Run pnpm db:seed.");
  return row.id;
}
