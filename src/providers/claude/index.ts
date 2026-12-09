import Anthropic from "@anthropic-ai/sdk"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { prices, type ModelId, type ModelPrice } from "../../shared/config"
import type { StructuredModel, TurnUsage } from "../../shared/domain"

/** Room for the longest reply (the plan) without streaming. */
const maxTokens = 16_000

/** The labeller, the competitor merge and the planner. */
export function createClaudeStructured(
  apiKey: string,
  modelId: string,
): StructuredModel {
  const price = priceOf(modelId)
  // Retries belong to the stages, so the SDK makes one attempt.
  const client = new Anthropic({ apiKey, maxRetries: 0 })

  return {
    modelId,
    async generate({ system, prompt, schema }) {
      // `parse` validates the reply with the zod schema and throws if invalid.
      const message = await client.messages.parse({
        model: modelId,
        max_tokens: maxTokens,
        system,
        messages: [{ role: "user", content: prompt }],
        output_config: { format: zodOutputFormat(schema) },
      })
      if (
        message.stop_reason !== "end_turn" ||
        message.parsed_output === null
      ) {
        throw new Error(
          `Claude gave no complete reply (${message.stop_reason})`,
        )
      }
      return { value: message.parsed_output, usage: usageOf(message, price) }
    },
  }
}

function priceOf(modelId: string): ModelPrice {
  if (!(modelId in prices)) {
    throw new Error(`No price in config for ${modelId}`)
  }
  return prices[modelId as ModelId]
}

/** No prompt caching is requested, so every input token is billed in full. */
function usageOf(message: Anthropic.Message, price: ModelPrice): TurnUsage {
  const { input_tokens, output_tokens, output_tokens_details } = message.usage
  return {
    inputTokens: input_tokens,
    outputTokens: output_tokens,
    reasoningTokens: output_tokens_details?.thinking_tokens ?? 0,
    searchCalls: 0,
    costUsd:
      (input_tokens * price.inputPerMTok +
        output_tokens * price.outputPerMTok) /
      1_000_000,
    searchCostEstimated: false,
  }
}
