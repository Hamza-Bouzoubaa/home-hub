import { zValidator } from "@hono/zod-validator";
import type { ValidationTargets } from "hono";
import { type ZodType, z } from "zod";

/**
 * Validates a request part with zod. Every invalid request gets the same shape:
 * 400 { error: "readable message" }.
 */
export function validate<Target extends keyof ValidationTargets, Schema extends ZodType>(
  target: Target,
  schema: Schema,
) {
  return zValidator(target, schema, (result, c) => {
    if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);
  });
}

/** A calendar day, "YYYY-MM-DD". */
export const isoDate = z.iso.date("Date must look like 2026-12-31");

/** Route param `:id` as a positive integer. */
export const idParam = z.object({ id: z.coerce.number().int().positive() });
