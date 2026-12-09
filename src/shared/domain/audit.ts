import { z } from "zod"

export const KeywordGroupSchema = z.object({
  id: z.string(),
  label: z.string(),
  keywords: z.array(z.string()).min(1),
  role: z.literal("separate").optional(),
  mustWin: z.boolean().optional(),
})
export type KeywordGroup = z.infer<typeof KeywordGroupSchema>

export const CitySchema = z.object({
  name: z.string(),
  country: z.string(),
  region: z.string(),
  timezone: z.string(),
  dataForSeoLocationCode: z.number().int(),
  languageCode: z.string(),
})
export type City = z.infer<typeof CitySchema>

/** Everything that makes one audit: brand, service, city and keyword groups. */
export const AuditConfigSchema = z.object({
  brand: z.string(),
  brandSpellings: z.array(z.string()).min(1),
  brandDomains: z.array(z.string()).min(1),
  bookingUrlPatterns: z.array(z.string()),
  knownBusinessNames: z.array(z.string()),
  service: z.string(),
  city: CitySchema,
  keywordGroups: z.array(KeywordGroupSchema).min(1),
  leftOutKeywords: z.array(
    z.object({ keyword: z.string(), reason: z.string() }),
  ),
})
export type AuditConfig = z.infer<typeof AuditConfigSchema>

/** Points at one audit folder; `date` is the UK date the run started (YYYY-MM-DD). */
export const AuditRefSchema = z.object({
  auditSlug: z.string(),
  city: z.string(),
  date: z.iso.date(),
})
export type AuditRef = z.infer<typeof AuditRefSchema>
