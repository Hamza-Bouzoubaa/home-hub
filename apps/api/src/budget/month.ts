import { z } from "zod";

/** A budget month as it appears in URLs and request bodies: "YYYY-MM". */
export const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must look like 2026-12");

/** assignments.month stores the first day of the month. */
export function firstDay(month: string) {
  return `${month}-01`;
}
