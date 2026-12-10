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

/** Points at one city folder: `<auditSlug>/<city>/`, home of keywords and questions. */
export const CityRefSchema = z.object({
  auditSlug: z.string(),
  city: z.string(),
})
export type CityRef = z.infer<typeof CityRefSchema>

/** Points at one run folder; `date` is the UK date the run started (YYYY-MM-DD). */
export const RunRefSchema = CityRefSchema.extend({ date: z.iso.date() })
export type RunRef = z.infer<typeof RunRefSchema>

/** Points at one city's files for one question set: `<city>/sets/<setId>/`. */
export const CitySetRefSchema = CityRefSchema.extend({ setId: z.string() })
export type CitySetRef = z.infer<typeof CitySetRefSchema>

/** The brand and its service, set once; cities and keyword groups come from a question set. */
export const BrandSettingsSchema = AuditConfigSchema.pick({
  brand: true,
  brandSpellings: true,
  brandDomains: true,
  bookingUrlPatterns: true,
  knownBusinessNames: true,
  service: true,
})
export type BrandSettings = z.infer<typeof BrandSettingsSchema>
