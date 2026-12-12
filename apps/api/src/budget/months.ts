import { asc } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db/client";
import { accounts, categories, categoryGroups } from "../db/schema/budget";
import { validate } from "../lib/validate";
import { month } from "./month";
import { categoryNumbers, totalAssigned } from "./month-numbers";
import { neededThisMonth } from "./targets";

const noMoney = { assigned: 0, activity: 0, available: 0 };

export const monthRoutes = new Hono().get(
  "/:month",
  validate("param", z.object({ month })),
  async (c) => {
    const { month } = c.req.valid("param");
    const [groups, rows, numbers, assignedEver, accountCount] = await Promise.all([
      db
        .select()
        .from(categoryGroups)
        .orderBy(asc(categoryGroups.sortOrder), asc(categoryGroups.id)),
      db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
      categoryNumbers(month),
      totalAssigned(),
      db.$count(accounts),
    ]);

    const budgetCategories = rows.map((category) => {
      const money = numbers.get(category.id) ?? noMoney;
      const target =
        category.targetType && category.targetAmount !== null
          ? { type: category.targetType, amount: category.targetAmount, date: category.targetDate }
          : null;
      return {
        id: category.id,
        groupId: category.groupId,
        name: category.name,
        emoji: category.emoji,
        kind: category.kind,
        hidden: category.hidden,
        ...money,
        target: target && { ...target, needed: neededThisMonth(target, month, money) },
      };
    });

    // Nobody assigns to Ready to Assign, so its "available" is all the income up to this month.
    const income = budgetCategories.find((category) => category.kind === "ready_to_assign");
    const overspent = budgetCategories.filter(
      (category) => category.kind === "regular" && category.available < 0,
    );

    return c.json({
      readyToAssign: (income?.available ?? 0) - assignedEver,
      overspent: {
        count: overspent.length,
        total: overspent.reduce((sum, category) => sum + category.available, 0),
      },
      hasAccounts: accountCount > 0,
      groups: groups.map((group) => ({
        id: group.id,
        name: group.name,
        categories: budgetCategories.filter((category) => category.groupId === group.id),
      })),
    });
  },
);
