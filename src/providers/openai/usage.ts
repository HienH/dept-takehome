import type { ResponseUsage } from "openai/resources/responses/responses"
import type { TurnUsage } from "../../shared/domain"
import { prices, type ModelPrice } from "../../shared/config"

/**
 * Tokens at the model's rates plus search calls at the search price.
 * `input_tokens` holds three parts billed apart: ordinary input, cache reads
 * (`cached_tokens`) and cache writes (`cache_write_tokens`).
 * `output_tokens` already includes the reasoning tokens.
 */
export function toTurnUsage(
  modelId: string,
  usage: ResponseUsage | undefined,
  search: { calls: number; perCallUsd: number },
): TurnUsage {
  if (!usage) throw new Error(`OpenAI reply for ${modelId} has no usage`)
  const price = priceFor(modelId)
  const { cached_tokens: cached, cache_write_tokens: cacheWrites } =
    usage.input_tokens_details
  const tokenCost =
    (usage.input_tokens - cached - cacheWrites) * price.inputPerMTok +
    billed(cached, price.cachedInputPerMTok, `${modelId} cached input`) +
    billed(cacheWrites, price.cacheWritePerMTok, `${modelId} cache writes`) +
    usage.output_tokens * price.outputPerMTok

  return {
    inputTokens: usage.input_tokens,
    outputTokens: usage.output_tokens,
    reasoningTokens: usage.output_tokens_details.reasoning_tokens,
    searchCalls: search.calls,
    costUsd: tokenCost / 1_000_000 + search.calls * search.perCallUsd,
    searchCostEstimated: false,
  }
}

function priceFor(modelId: string): ModelPrice {
  const price = (prices as Record<string, ModelPrice | undefined>)[modelId]
  if (!price) throw new Error(`No price in config for model ${modelId}`)
  return price
}

/** Tokens times a per-million rate; a missing rate is only fine for zero tokens. */
function billed(tokens: number, perMTok: number | undefined, what: string) {
  if (tokens === 0) return 0
  if (perMTok === undefined) throw new Error(`No price in config for ${what}`)
  return tokens * perMTok
}
