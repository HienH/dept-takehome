import { z } from "zod"
import {
  KeywordCheckRequestSchema,
  type KeywordMetric,
} from "../../shared/domain"

const OK = 20000

/** One search with its Google Ads metrics, as both keyword endpoints return it. */
export const resultItemSchema = z.object({
  keyword: z.string(),
  search_volume: z.number().int().nullable(),
  cpc: z.number().nullable(),
  competition: z.enum(["LOW", "MEDIUM", "HIGH"]).nullable(),
})
type ResultItem = z.infer<typeof resultItemSchema>

/** Present on every DataForSEO body and task, error bodies included (where `tasks` may be null). */
export const statusSchema = z.object({
  status_code: z.number(),
  status_message: z.string(),
})

/** Google Ads search volume, live endpoint: one task per request. */
const responseSchema = z.object({
  status_code: z.number(),
  status_message: z.string(),
  cost: z.number(),
  tasks: z.tuple([
    statusSchema.extend({
      cost: z.number(),
      data: KeywordCheckRequestSchema,
      result: z.array(resultItemSchema).nullable(),
    }),
  ]),
})

export type SearchVolumeResponse = z.infer<typeof responseSchema>

/** The top-level status message of any body, or null when it has none. */
export function statusMessageOf(raw: unknown): string | null {
  const status = statusSchema.safeParse(raw)
  return status.success
    ? `${status.data.status_code} ${status.data.status_message}`
    : null
}

/**
 * Validates a raw one-task response against `schema` and rejects a non-OK
 * status, top level or task. The top-level status is checked first, so an
 * error body reports its own message rather than a schema error.
 */
export function parseOneTask<
  T extends { tasks: [z.infer<typeof statusSchema>] },
>(raw: unknown, schema: z.ZodType<T>): T {
  const status = statusSchema.parse(raw)
  if (status.status_code !== OK) {
    throw new Error(`DataForSEO: ${statusMessageOf(raw)}`)
  }
  const response = schema.parse(raw)
  const [task] = response.tasks
  if (task.status_code !== OK) {
    throw new Error(
      `DataForSEO task: ${task.status_code} ${task.status_message}`,
    )
  }
  return response
}

/** A search volume response, validated and OK. */
export function parseResponse(raw: unknown): SearchVolumeResponse {
  return parseOneTask(raw, responseSchema)
}

/** A null from Google maps to null ("no data") on purpose, never 0. */
export function toKeywordMetric(item: ResultItem): KeywordMetric {
  return {
    keyword: item.keyword,
    volume: item.search_volume,
    cpcUsd: item.cpc,
    competition: item.competition,
  }
}

/**
 * One metric per requested keyword, in request order. A keyword missing from
 * the response maps to null ("no data") as well.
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
    return item
      ? toKeywordMetric(item)
      : { keyword, volume: null, cpcUsd: null, competition: null }
  })
}
