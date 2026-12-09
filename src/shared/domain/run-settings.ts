import { z } from "zod"
import { EngineIdSchema } from "./answers"

/**
 * `<date>/run-settings.json`: the settings a run folder started with, written
 * once, so a later config change never alters how an old run is counted.
 */
export const RunSettingsFileSchema = z.object({
  runsPerQuestion: z.number().int().positive(),
  engines: z.array(z.object({ engine: EngineIdSchema, modelId: z.string() })),
  startedAt: z.iso.datetime({ offset: true }),
})
export type RunSettingsFile = z.infer<typeof RunSettingsFileSchema>
