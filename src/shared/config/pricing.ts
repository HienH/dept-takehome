import { EngineIdSchema, type EngineId, type RunCallEstimate } from "../domain"
import {
  estimateAssumptions,
  models,
  prices,
  searchPrices,
  type ModelPrice,
} from "./index"

/** Token counts billed at different rates. Each token is in exactly one. */
export interface BilledTokens {
  input: number
  cachedInput: number
  cacheWrite?: number
  output: number
}

/** The config price for a model; throws for a model `prices` does not cover. */
export function priceOf(modelId: string): ModelPrice {
  const price = (prices as Record<string, ModelPrice | undefined>)[modelId]
  if (!price) throw new Error(`No price in config for model ${modelId}`)
  return price
}

/** USD for the tokens at the model's config rates. */
export function tokenCostUsd(modelId: string, tokens: BilledTokens): number {
  const price = priceOf(modelId)
  const perMTok =
    tokens.input * price.inputPerMTok +
    billed(
      tokens.cachedInput,
      price.cachedInputPerMTok,
      `${modelId} cached input`,
    ) +
    billed(
      tokens.cacheWrite ?? 0,
      price.cacheWritePerMTok,
      `${modelId} cache writes`,
    ) +
    tokens.output * price.outputPerMTok
  return perMTok / 1_000_000
}

/** Tokens times a per-million rate; a missing rate is only fine for zero tokens. */
function billed(tokens: number, perMTok: number | undefined, what: string) {
  if (tokens === 0) return 0
  if (perMTok === undefined) throw new Error(`No price in config for ${what}`)
  return tokens * perMTok
}

/** Worst-case search fee per call: Gemini's free monthly queries are ignored. */
const searchUsdPerCall = {
  chatgpt: searchPrices.chatgptPerCallUsd,
  gemini: searchPrices.geminiPerQueryUsd,
} satisfies Record<EngineId, number>

/**
 * Estimated USD for one run: the tested calls and their searches, split
 * evenly across the engines, the labeller calls, one merge and one plan.
 */
export function estimateRunUsd(calls: RunCallEstimate): number {
  const engines = EngineIdSchema.options
  const testedUsd = engines.reduce(
    (sum, engine) =>
      sum +
      (calls.testedCalls / engines.length) *
        tokenCostUsd(models.engines[engine], estimateAssumptions.testedCall) +
      (calls.searchCalls / engines.length) * searchUsdPerCall[engine],
    0,
  )
  const labellerUsd =
    calls.labellerCalls *
    tokenCostUsd(models.labeller, estimateAssumptions.labellerCall)
  return (
    testedUsd +
    labellerUsd +
    tokenCostUsd(models.merger, estimateAssumptions.mergeCall) +
    tokenCostUsd(models.planner, estimateAssumptions.planCall)
  )
}

/** Estimated USD for one helper call on a question set: grouping suggestions or drafting questions. */
export function estimateHelperUsd(kind: "group" | "draft"): number {
  return kind === "group"
    ? tokenCostUsd(models.grouper, estimateAssumptions.groupCall)
    : tokenCostUsd(models.drafter, estimateAssumptions.draftCall)
}
