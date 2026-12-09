import { z } from "zod"
import { TurnUsageSchema } from "./answers"
import { BookabilitySchema } from "./labels"
import { RateSchema } from "./metrics"

/** 20 answers labelled by hand. "n/a" bookability matches only "n/a". */
export const AnswerKeyFileSchema = z.array(
  z.object({
    answerId: z.string(),
    brandNamed: z.boolean(),
    pick: z.string(),
    bookability: z.union([BookabilitySchema, z.literal("n/a")]),
  }),
)
export type AnswerKeyFile = z.infer<typeof AnswerKeyFileSchema>

/** Each check scored on its own. */
export const EvalResultSchema = z.object({
  brandNamed: RateSchema,
  pick: RateSchema,
  bookability: RateSchema,
  labellerModel: z.string(),
  promptVersion: z.string(),
  ranAt: z.iso.datetime({ offset: true }),
  usage: TurnUsageSchema,
})
export type EvalResult = z.infer<typeof EvalResultSchema>
