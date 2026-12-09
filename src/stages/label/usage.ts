import type { TurnUsage } from "../../shared/domain"

/** A label that failed after retries has no usage the provider reported. */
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
