import type { ResponseUsage } from "openai/resources/responses/responses"
import type { TurnUsage } from "../../shared/domain"
import { prices, type ModelPrice } from "../../shared/config"

/**
 * Tokens at the model's rates plus search calls at the search price.
 * `input_tokens` includes the cached tokens and `output_tokens` includes the
 * reasoning tokens, so neither is billed twice.
 */
export function toTurnUsage(
  modelId: string,
  usage: ResponseUsage | undefined,
  search: { calls: number; perCallUsd: number },
): TurnUsage {
  if (!usage) throw new Error(`OpenAI reply for ${modelId} has no usage`)
  const price = priceFor(modelId)
  const cached = usage.input_tokens_details.cached_tokens
  const tokenCost =
    (usage.input_tokens - cached) * price.inputPerMTok +
    cached * (price.cachedInputPerMTok ?? price.inputPerMTok) +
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
