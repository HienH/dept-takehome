import { z } from "zod"
import { RunRefSchema } from "./audit"
import { EngineIdSchema } from "./answers"
import { FxRateSchema } from "./keywords"

/** `report.json`: what was scanned, when, how, and what it cost. */
export const RunManifestSchema = z.object({
  runRef: RunRefSchema,
  answeredBetween: z
    .object({ firstUk: z.string(), lastUk: z.string() })
    .nullable(),
  engines: z.array(
    z.object({
      engine: EngineIdSchema,
      modelId: z.string(),
      locationSent: z.unknown().nullable(),
    }),
  ),
  runsPerQuestion: z.number().int(),
  questionCount: z.number().int(),
  fx: FxRateSchema,
  /** The most calls the run may make to the tested models, retries included. */
  callCap: z.number().int(),
  /** Every labelling model and prompt version used, as saved on the labels. */
  labellers: z.array(
    z.object({ modelId: z.string(), promptVersion: z.string() }),
  ),
  collected: z.object({
    expectedRuns: z.number().int(),
    collectedRuns: z.number().int(),
  }),
  costs: z.object({
    keywordsUsd: z.number(),
    testedUsd: z.number(),
    helperUsd: z.number(),
    totalUsd: z.number(),
  }),
})
export type RunManifest = z.infer<typeof RunManifestSchema>
