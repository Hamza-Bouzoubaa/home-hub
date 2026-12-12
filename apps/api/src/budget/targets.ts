import type { targetType } from "../db/schema/budget";

export type Target = {
  type: (typeof targetType.enumValues)[number];
  amount: number;
  /** yearly: next due date (repeats). by_date: the goal date. null for monthly. */
  date: string | null;
};

/** Months from `month` to the target's due month, both counted: due this month = 1. */
function monthsLeft(target: Target, month: string) {
  const [year = 0, monthNumber = 0] = month.split("-").map(Number);
  const [dueYear = 0, dueMonth = 0] = (target.date ?? month).split("-").map(Number);
  const gap = (dueYear - year) * 12 + (dueMonth - monthNumber);
  // A yearly target repeats, so the next due month is always 0 to 11 months away.
  if (target.type === "yearly") return (((gap % 12) + 12) % 12) + 1;
  // A goal date already behind us wants everything now.
  return Math.max(gap, 0) + 1;
}

/**
 * What is still left to assign in `month` ("YYYY-MM") to stay on track.
 * Monthly: assign the amount every month. Yearly and by date: what's missing, before this
 * month's assignment, is spread over the months left; this month's assignment counts toward it.
 */
export function neededThisMonth(
  target: Target,
  month: string,
  { assigned, available }: { assigned: number; available: number },
) {
  if (target.type === "monthly") return Math.max(0, target.amount - assigned);
  const missing = Math.max(0, target.amount - (available - assigned));
  // Round up so the last month never comes up a cent short.
  return Math.max(0, Math.ceil(missing / monthsLeft(target, month)) - assigned);
}
