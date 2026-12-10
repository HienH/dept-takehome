import { z } from "zod"
import { EngineIdSchema } from "./answers"
import { QuestionSetRefSchema } from "./question-set"

/** Display names of what was scanned, as the report shows them. */
export const AuditNamesSchema = z.object({
  brand: z.string(),
  service: z.string(),
  city: z.string(),
})
export type AuditNames = z.infer<typeof AuditNamesSchema>

/**
 * `<date>/run-settings.json`: the settings a run folder started with, written
 * once, so a later config change never alters how an old run is counted.
 * `sample` marks a run made offline by fake models about fictional businesses.
 */
export const RunSettingsFileSchema = z.object({
  audit: AuditNamesSchema,
  sample: z.boolean(),
  runsPerQuestion: z.number().int().positive(),
  engines: z.array(z.object({ engine: EngineIdSchema, modelId: z.string() })),
  startedAt: z.iso.datetime({ offset: true }),
  /** The set the run asked; absent in run folders from before step 4. */
  questionSet: QuestionSetRefSchema.optional(),
})
export type RunSettingsFile = z.infer<typeof RunSettingsFileSchema>
