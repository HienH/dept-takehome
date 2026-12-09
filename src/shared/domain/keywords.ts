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
