import { z } from "zod"
import { TurnUsageSchema } from "./answers"

export const FixSchema = z.object({
  rank: z.number().int().positive(),
  title: z.string(),
  detail: z.string(),
  horizon: z.enum(["quick", "medium", "long"]),
  /** Answer ids that support this fix. */
  evidence: z.array(z.string()).min(1),
})
export type Fix = z.infer<typeof FixSchema>

export const PlanFileSchema = z.object({
  fixes: z.array(FixSchema),
  model: z.string(),
  promptVersion: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
  usage: TurnUsageSchema,
})
export type PlanFile = z.infer<typeof PlanFileSchema>

/**
 * `plan-failure.json`: a plan that failed after retries. Its replies were paid
 * for, so the summed usage of every failed attempt is kept and counted.
 */
export const PlanFailureFileSchema = z.object({
  error: z.string(),
  failedAt: z.iso.datetime({ offset: true }),
  usage: TurnUsageSchema,
})
export type PlanFailureFile = z.infer<typeof PlanFailureFileSchema>
