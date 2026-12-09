import type { ResponseUsage } from "openai/resources/responses/responses"
import type { TurnUsage } from "../../shared/domain"
import { tokenCostUsd } from "../../shared/config/pricing"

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
  const { cached_tokens: cached, cache_write_tokens: cacheWrites } =
    usage.input_tokens_details
  const tokenCost = tokenCostUsd(modelId, {
    input: usage.input_tokens - cached - cacheWrites,
    cachedInput: cached,
    cacheWrite: cacheWrites,
    output: usage.output_tokens,
  })

  return {
    inputTokens: usage.input_tokens,
    outputTokens: usage.output_tokens,
    reasoningTokens: usage.output_tokens_details.reasoning_tokens,
    searchCalls: search.calls,
    costUsd: tokenCost + search.calls * search.perCallUsd,
    searchCostEstimated: false,
  }
}
