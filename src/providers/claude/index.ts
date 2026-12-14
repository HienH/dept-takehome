import Anthropic from "@anthropic-ai/sdk"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { priceOf, tokenCostUsd } from "../../shared/config/pricing"
import { refuseOnAuthFailure } from "../../shared/lib/refuse-on-auth-failure"
import {
  UnusableReply,
  type StructuredModel,
  type TurnUsage,
} from "../../shared/domain"

/** Room for the longest reply (the plan) without streaming. */
const maxTokens = 16_000

/** Every structured helper: grouper, drafter, labeller, merger and planner. */
export function createClaudeStructured(
  apiKey: string,
  modelId: string,
): StructuredModel {
  // Fail at start, not after a paid call, when config has no price.
  priceOf(modelId)
  // Retries belong to the stages, so the SDK makes one attempt.
  const client = new Anthropic({ apiKey, maxRetries: 0 })

  return {
    modelId,
    async generate({ system, prompt, schema }) {
      // `parse` validates the reply with the zod schema and throws if invalid.
      const message = await refuseOnAuthFailure(
        "Anthropic",
        "ANTHROPIC_API_KEY",
        () =>
          client.messages.parse({
            model: modelId,
            max_tokens: maxTokens,
            system,
            messages: [{ role: "user", content: prompt }],
            output_config: { format: zodOutputFormat(schema) },
          }),
      )
      const usage = toTurnUsage(modelId, message.usage)
      if (message.stop_reason === "max_tokens") {
        throw new UnusableReply(
          `Claude's reply was cut off at ${maxTokens} tokens`,
          usage,
          false,
        )
      }
      if (message.parsed_output === null) {
        throw new UnusableReply(
          `Claude reply has no text to parse (stop reason: ${message.stop_reason})`,
          usage,
          true,
        )
      }
      return { value: message.parsed_output, usage }
    },
  }
}

/** `input_tokens` excludes cache reads and writes, which are billed apart. */
function toTurnUsage(modelId: string, usage: Anthropic.Usage): TurnUsage {
  const cachedInput = usage.cache_read_input_tokens ?? 0
  const cacheWrite = usage.cache_creation_input_tokens ?? 0
  return {
    inputTokens: usage.input_tokens + cachedInput + cacheWrite,
    outputTokens: usage.output_tokens,
    reasoningTokens: usage.output_tokens_details?.thinking_tokens ?? 0,
    searchCalls: 0,
    costUsd: tokenCostUsd(modelId, {
      input: usage.input_tokens,
      cachedInput,
      cacheWrite,
      output: usage.output_tokens,
    }),
    searchCostEstimated: false,
  }
}
