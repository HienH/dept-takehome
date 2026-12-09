import { prices, type ModelPrice } from "./index"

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
