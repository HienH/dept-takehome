import { z } from "zod"
import type { KeywordIdeasSource } from "../../shared/domain"
import { dataForSeo } from "../../shared/config"
import { requestDataForSeo, type DataForSeoCreds } from "./client"
import {
  parseOneTask,
  resultItemSchema,
  statusSchema,
  toKeywordMetric,
} from "./response"

const PATH = "keywords_data/google_ads/keywords_for_keywords/live"

/** Keywords For Keywords, live endpoint: one task per request. */
const responseSchema = z.object({
  cost: z.number(),
  tasks: z.tuple([
    statusSchema.extend({
      result: z.array(resultItemSchema).nullable(),
    }),
  ]),
})

/**
 * Google Ads keyword ideas for up to 20 seed searches in one location.
 * One paid call per request; retries belong to the caller.
 */
export function createDataForSeoIdeas(
  creds: DataForSeoCreds,
): KeywordIdeasSource {
  return {
    async ideas(seeds, locationCode, languageCode) {
      if (seeds.length === 0 || seeds.length > dataForSeo.ideasMaxSeeds) {
        throw new Error(
          `DataForSEO ideas take 1 to ${dataForSeo.ideasMaxSeeds} seeds, got ${seeds.length}`,
        )
      }
      const raw = await requestDataForSeo(creds, PATH, [
        {
          keywords: seeds,
          location_code: locationCode,
          language_code: languageCode,
        },
      ])
      const response = parseOneTask(raw, responseSchema)
      return {
        metrics: (response.tasks[0].result ?? []).map(toKeywordMetric),
        costUsd: response.cost,
        fetchedAt: new Date().toISOString(),
        raw,
      }
    },
  }
}
