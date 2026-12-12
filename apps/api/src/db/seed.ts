import { db } from "./client";
import { categories, categoryGroups } from "./schema/budget";

// [name, emoji] per group. Credit card payment categories are created with each card account.
const starterCategories: Record<string, [string, string][]> = {
  Bills: [
    ["Rent", "🏠"],
    ["Hydro", "💡"],
    ["Internet", "🌐"],
    ["Phones", "📱"],
    ["Tenant insurance", "🛡️"],
    ["Car insurance", "🚗"],
  ],
  Everyday: [
    ["Groceries", "🛒"],
    ["Dining out", "🍜"],
    ["Transit & gas", "⛽"],
    ["Household supplies", "🧻"],
    ["Personal care", "🧴"],
    ["Health & pharmacy", "💊"],
  ],
  Lifestyle: [
    ["Entertainment", "🎬"],
    ["Subscriptions", "📺"],
    ["Clothing", "👕"],
    ["Gifts", "🎁"],
    ["Hobbies", "🎨"],
  ],
  "True expenses": [
    ["Car maintenance", "🔧"],
    ["Annual fees", "📅"],
    ["Medical & dental", "🦷"],
    ["Christmas", "🎄"],
  ],
  "Savings goals": [
    ["Emergency fund", "🧯"],
    ["House (FHSA)", "🏡"],
    ["Retirement (TFSA / RRSP)", "🌴"],
    ["Vacation", "✈️"],
  ],
  Debt: [["Loan interest", "🏦"]],
  "Credit cards": [],
};

async function seed() {
  if ((await db.$count(categories)) > 0) {
    console.log("Categories already exist, nothing to seed.");
    return;
  }

  await db.transaction(async (tx) => {
    await tx
      .insert(categories)
      .values({ name: "Ready to Assign", emoji: "💵", kind: "ready_to_assign" });

    const groups = await tx
      .insert(categoryGroups)
      .values(Object.keys(starterCategories).map((name, sortOrder) => ({ name, sortOrder })))
      .returning();

    const rows = groups.flatMap((group) =>
      (starterCategories[group.name] ?? []).map(([name, emoji], sortOrder) => ({
        groupId: group.id,
        name,
        emoji,
        sortOrder,
      })),
    );
    await tx.insert(categories).values(rows);
  });

  console.log("Seeded Ready to Assign and the starter categories.");
}

await seed();
await db.$client.end();
