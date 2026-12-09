import { z } from "zod"
import type { KeywordMetric } from "../../shared/domain"

const OK = 20000

const resultItemSchema = z.object({
  keyword: z.string(),
  search_volume: z.number().int().nullable(),
  cpc: z.number().nullable(),
  competition: z.enum(["LOW", "MEDIUM", "HIGH"]).nullable(),
})

/** Google Ads search volume, live endpoint: one task per request. */
const responseSchema = z.object({
  status_code: z.number(),
  status_message: z.string(),
  cost: z.number(),
  tasks: z.tuple([
    z.object({
      status_code: z.number(),
      status_message: z.string(),
      cost: z.number(),
      data: z.object({
        location_code: z.number().int(),
        language_code: z.string(),
        keywords: z.array(z.string()),
      }),
      result: z.array(resultItemSchema).nullable(),
    }),
  ]),
})

export type SearchVolumeResponse = z.infer<typeof responseSchema>

/** Validates a raw response and rejects a non-OK status, top level or task. */
export function parseResponse(raw: unknown): SearchVolumeResponse {
  const response = responseSchema.parse(raw)
  const [task] = response.tasks
  if (response.status_code !== OK || task.status_code !== OK) {
    throw new Error(
      `DataForSEO: ${response.status_code} ${response.status_message} / ` +
        `${task.status_code} ${task.status_message}`,
    )
  }
  return response
}

/**
 * One metric per requested keyword, in request order. A keyword absent from
 * the result has no data (null), never 0.
 */
export function toKeywordMetrics(
  response: SearchVolumeResponse,
  keywords: string[],
): KeywordMetric[] {
  const byKeyword = new Map(
    (response.tasks[0].result ?? []).map((item) => [item.keyword, item]),
  )
  return keywords.map((keyword) => {
    const item = byKeyword.get(keyword)
    return {
      keyword,
      volume: item?.search_volume ?? null,
      cpcUsd: item?.cpc ?? null,
      competition: item?.competition ?? null,
    }
  })
}
