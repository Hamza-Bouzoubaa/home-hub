import { describe, expect, it } from "vitest";
import { neededThisMonth } from "./targets";

describe("neededThisMonth", () => {
  it("monthly: what's left of the amount after this month's assignment", () => {
    const groceries = { type: "monthly", amount: 80_000, date: null } as const;
    expect(neededThisMonth(groceries, "2026-12", { assigned: 62_000, available: 500_000 })).toBe(
      18_000,
    );
    expect(neededThisMonth(groceries, "2026-12", { assigned: 90_000, available: 90_000 })).toBe(0);
  });

  it("yearly: spreads what's missing over the months until the next due date", () => {
    // Due every July: viewed in December, the next one is July 2027, 8 months counting December.
    const trip = { type: "yearly", amount: 600_000, date: "2026-07-01" } as const;
    expect(neededThisMonth(trip, "2026-12", { assigned: 0, available: 200_000 })).toBe(50_000);
    expect(neededThisMonth(trip, "2027-07", { assigned: 0, available: 500_000 })).toBe(100_000);
  });

  it("by date: spreads what's missing and rounds up to the cent", () => {
    const vacation = { type: "by_date", amount: 360_000, date: "2027-06-30" } as const;
    // $3,600 over Dec…Jun (7 months) = $514.2857…
    expect(neededThisMonth(vacation, "2026-12", { assigned: 0, available: 0 })).toBe(51_429);
    expect(neededThisMonth(vacation, "2026-12", { assigned: 20_000, available: 20_000 })).toBe(
      31_429,
    );
  });

  it("by date: once the date has passed, everything missing is needed now", () => {
    const goal = { type: "by_date", amount: 100_000, date: "2026-03-01" } as const;
    expect(neededThisMonth(goal, "2026-12", { assigned: 0, available: 40_000 })).toBe(60_000);
  });

  it("needs nothing once the money is there", () => {
    const goal = { type: "by_date", amount: 100_000, date: "2027-03-01" } as const;
    expect(neededThisMonth(goal, "2026-12", { assigned: 0, available: 150_000 })).toBe(0);
  });
});
