import { eq, max } from "drizzle-orm";
import { categories, categoryGroups } from "../db/schema/budget";
import { oneRow } from "./one-row";
import type { Tx } from "./ready-to-assign";

/** Every credit card gets its own payment category, where the money for the bill builds up. */
export async function createCardCategory(tx: Tx, card: { id: number; name: string }) {
  const groupId = await cardGroupId(tx);
  const [last] = await tx
    .select({ sortOrder: max(categories.sortOrder) })
    .from(categories)
    .where(eq(categories.groupId, groupId));
  await tx.insert(categories).values({
    groupId,
    name: card.name,
    emoji: "💳",
    kind: "credit_card_payment",
    cardAccountId: card.id,
    sortOrder: (last?.sortOrder ?? -1) + 1,
  });
}

/** The "Credit cards" group, created last in the list if it was deleted or never seeded. */
async function cardGroupId(tx: Tx) {
  const name = "Credit cards";
  const [existing] = await tx
    .select({ id: categoryGroups.id })
    .from(categoryGroups)
    .where(eq(categoryGroups.name, name));
  if (existing) return existing.id;

  const [last] = await tx.select({ sortOrder: max(categoryGroups.sortOrder) }).from(categoryGroups);
  const created = oneRow(
    await tx
      .insert(categoryGroups)
      .values({ name, sortOrder: (last?.sortOrder ?? -1) + 1 })
      .returning({ id: categoryGroups.id }),
  );
  return created.id;
}
