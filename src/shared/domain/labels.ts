import { z } from "zod"
import { TurnUsageSchema } from "./answers"

/** A claim as Claude returns it: what was said, its kind and who it is about. */
export const AiClaimSchema = z.object({
  text: z.string(),
  kind: z.enum(["hours", "price", "service"]),
  /** The business the claim is about, as written, or "none". */
  business: z.string(),
})
export type AiClaim = z.infer<typeof AiClaimSchema>

/** A saved claim: code decides whether it is about the brand, as for the pick. */
export const ClaimSchema = AiClaimSchema.extend({
  aboutBrand: z.boolean(),
})
export type Claim = z.infer<typeof ClaimSchema>

/** 0 no brand link, 1 brand domain but not booking, 2 brand booking page. */
export const BookabilitySchema = z.literal([0, 1, 2])
export type Bookability = z.infer<typeof BookabilitySchema>

/**
 * "n/a" bookability is not stored here: computeMetrics applies it after hand
 * checks, from the final "named" value.
 */
export const Turn1LabelSchema = z.object({
  brandNamedCode: z.boolean(),
  brandNamedAi: z.boolean(),
  brandCitedCode: z.boolean(),
  needsHandCheck: z.boolean(),
  businesses: z.array(z.string()),
  bookabilityFromUrls: BookabilitySchema,
  claims: z.array(ClaimSchema),
})
export type Turn1Label = z.infer<typeof Turn1LabelSchema>

export const Turn2LabelSchema = z.object({
  /** The business the AI picked, or "none". */
  pick: z.string(),
  pickIsBrand: z.boolean(),
  reasons: z.array(z.string()),
})
export type Turn2Label = z.infer<typeof Turn2LabelSchema>

export const LabelFileSchema = z.object({
  answerId: z.string(),
  labellerModel: z.string(),
  promptVersion: z.string(),
  labelledAt: z.iso.datetime({ offset: true }),
  usage: TurnUsageSchema,
  result: z.discriminatedUnion("ok", [
    z.object({
      ok: z.literal(true),
      turn1: Turn1LabelSchema,
      turn2: Turn2LabelSchema.nullable(),
    }),
    z.object({ ok: z.literal(false), error: z.string() }),
  ]),
})
export type LabelFile = z.infer<typeof LabelFileSchema>

/** What Claude returns. It is never told what the code found. */
export const AiLabelSchema = z.object({
  businesses: z.array(z.string()),
  brandNamed: z.boolean(),
  claims: z.array(AiClaimSchema),
  pick: z.string(),
  reasons: z.array(z.string()),
})
export type AiLabel = z.infer<typeof AiLabelSchema>

/** `<date>/hand-checks.json`; a missing file means no hand checks yet. */
export const HandChecksFileSchema = z.array(
  z.object({ answerId: z.string(), brandNamed: z.boolean() }),
)
export type HandChecksFile = z.infer<typeof HandChecksFileSchema>
