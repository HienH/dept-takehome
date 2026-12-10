import { z } from "zod"

/** Volume null means "no data", which is not 0. */
export const KeywordMetricSchema = z.object({
  keyword: z.string(),
  volume: z.number().int().nullable(),
  cpcUsd: z.number().nullable(),
  competition: z.enum(["LOW", "MEDIUM", "HIGH"]).nullable(),
})
export type KeywordMetric = z.infer<typeof KeywordMetricSchema>

export const FxRateSchema = z.object({
  usdToGbp: z.number().positive(),
  date: z.iso.date(),
  source: z.string(),
})
export type FxRate = z.infer<typeof FxRateSchema>

export const KeywordGroupResultSchema = z.object({
  id: z.string(),
  label: z.string(),
  keywords: z.array(KeywordMetricSchema),
  volume: z.number().int().nullable(),
  cpcUsd: z.number().nullable(),
  cpcGbp: z.number().nullable(),
  lowConfidence: z.boolean(),
})
export type KeywordGroupResult = z.infer<typeof KeywordGroupResultSchema>

export const LeftOutKeywordSchema = z.object({
  keyword: z.string(),
  volume: z.number().int().nullable(),
  reason: z.string(),
})
export type LeftOutKeyword = z.infer<typeof LeftOutKeywordSchema>

export const KeywordsFileSchema = z.object({
  source: z.enum(["live", "saved"]),
  fetchedAt: z.iso.datetime({ offset: true }),
  locationCode: z.number().int(),
  fx: FxRateSchema,
  groups: z.array(KeywordGroupResultSchema),
  leftOut: z.array(LeftOutKeywordSchema),
  usage: z.object({ dataForSeoUsd: z.number(), fxCalls: z.number().int() }),
})
export type KeywordsFile = z.infer<typeof KeywordsFileSchema>

/** What a DataForSEO search volume request asked for, as echoed in its reply. */
export const KeywordCheckRequestSchema = z.object({
  location_code: z.number().int(),
  language_code: z.string(),
  keywords: z.array(z.string()),
})

/** The part of a saved DataForSEO search volume reply that says what it asked for. */
export const SavedKeywordCheckSchema = z.object({
  tasks: z.tuple([z.object({ data: KeywordCheckRequestSchema })]),
})
export type SavedKeywordCheck = z.infer<typeof SavedKeywordCheckSchema>

/**
 * True when a saved reply asked for this location and language and for every
 * keyword, so replaying it cannot pass a keyword it never asked about as "no data".
 */
export function savedCheckCovers(
  check: SavedKeywordCheck,
  locationCode: number,
  languageCode: string,
  keywords: string[],
): boolean {
  const { data } = check.tasks[0]
  return (
    data.location_code === locationCode &&
    data.language_code === languageCode &&
    keywords.every((keyword) => data.keywords.includes(keyword))
  )
}
