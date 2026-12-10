import { z } from "zod"

export const EngineIdSchema = z.enum(["chatgpt", "gemini"])
export type EngineId = z.infer<typeof EngineIdSchema>

/** `resolved` is false when a Gemini redirect link would not resolve (SPEC decision 11). */
export const CitationSchema = z.object({
  url: z.string(),
  domain: z.string(),
  title: z.string().nullable(),
  resolved: z.boolean(),
})
export type Citation = z.infer<typeof CitationSchema>

export const TurnUsageSchema = z.object({
  inputTokens: z.number().int(),
  outputTokens: z.number().int(),
  reasoningTokens: z.number().int(),
  searchCalls: z.number().int(),
  costUsd: z.number(),
  searchCostEstimated: z.boolean(),
})
export type TurnUsage = z.infer<typeof TurnUsageSchema>

/** What turn 2 needs to continue the conversation, even after a restart. */
export const ContinuationSchema = z.discriminatedUnion("engine", [
  z.object({ engine: z.literal("chatgpt"), responseId: z.string() }),
  // The Gemini history holds both the user question and the model reply.
  z.object({ engine: z.literal("gemini"), history: z.array(z.unknown()) }),
])
export type Continuation = z.infer<typeof ContinuationSchema>

export const EngineTurnSchema = z.object({
  text: z.string(),
  citations: z.array(CitationSchema),
  searchRan: z.boolean(),
  searchQueries: z.array(z.string()),
  usage: TurnUsageSchema,
  /** The exact location payload sent; null for Gemini, which has none. */
  locationSent: z.unknown().nullable(),
  modelId: z.string(),
  modelReported: z.string(),
  continuation: ContinuationSchema,
  raw: z.unknown(),
})
export type EngineTurn = z.infer<typeof EngineTurnSchema>

/** Turn 3 is the must-win follow-up: saved raw, never labelled or counted. */
export const TurnNumberSchema = z.literal([1, 2, 3])
export type TurnNumber = z.infer<typeof TurnNumberSchema>

/** Saved in `raw/` only on success, write-once. */
export const RawTurnFileSchema = z.object({
  answerId: z.string(),
  questionId: z.string(),
  engine: EngineIdSchema,
  run: z.number().int().positive(),
  turn: TurnNumberSchema,
  ukDateTime: z.string(),
  prompt: z.string(),
  attempts: z.number().int().positive(),
  reply: EngineTurnSchema,
})
export type RawTurnFile = z.infer<typeof RawTurnFileSchema>

/** Saved in `failures/` when a turn still fails after retries. */
export const FailedTurnFileSchema = z.object({
  answerId: z.string(),
  turn: TurnNumberSchema,
  ukDateTime: z.string(),
  attempts: z.number().int().positive(),
  error: z.string(),
})
export type FailedTurnFile = z.infer<typeof FailedTurnFileSchema>

/** One answer is one run of one question on one engine (both turns). */
export function answerId(questionId: string, engine: EngineId, run: number) {
  return `${questionId}--${engine}--run${run}`
}

/** The engine an answer id names: "free-eye-test--chatgpt--run1" is chatgpt. */
export function engineOfAnswer(id: string): EngineId {
  return EngineIdSchema.parse(id.split("--").at(-2))
}

export function rawFileName(
  questionId: string,
  engine: EngineId,
  run: number,
  turn: TurnNumber,
) {
  return `${answerId(questionId, engine, run)}--turn${turn}.json`
}

export function failureFileName(
  questionId: string,
  engine: EngineId,
  run: number,
  turn: TurnNumber,
  ukDateTime: string,
) {
  // "2026-12-09T10:00:00+00:00" becomes "2026-12-09T10-00-00" (UK local time).
  const stamp = ukDateTime.slice(0, 19).replaceAll(":", "-")
  return `${answerId(questionId, engine, run)}--turn${turn}--${stamp}.json`
}

/** Zero usage, the start of a sum. */
export const noUsage: TurnUsage = {
  inputTokens: 0,
  outputTokens: 0,
  reasoningTokens: 0,
  searchCalls: 0,
  costUsd: 0,
  searchCostEstimated: false,
}

export function addUsage(a: TurnUsage, b: TurnUsage): TurnUsage {
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    reasoningTokens: a.reasoningTokens + b.reasoningTokens,
    searchCalls: a.searchCalls + b.searchCalls,
    costUsd: a.costUsd + b.costUsd,
    searchCostEstimated: a.searchCostEstimated || b.searchCostEstimated,
  }
}
