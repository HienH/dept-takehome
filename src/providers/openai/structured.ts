import { zodTextFormat } from "openai/helpers/zod"
import type { StructuredModel } from "../../shared/domain"
import { createClient } from "./client"
import { toTurnUsage } from "./usage"

/**
 * The question drafter. The SDK validates the reply against the zod schema
 * and throws when it does not match; a refusal or cut-off reply throws here.
 */
export function createOpenAiStructured(
  apiKey: string,
  modelId: string,
): StructuredModel {
  const client = createClient(apiKey)

  return {
    modelId,
    async generate({ system, prompt, schema, name }) {
      const response = await client.responses.parse({
        model: modelId,
        instructions: system,
        input: prompt,
        text: { format: zodTextFormat(schema, name) },
        // A one-off call: nothing continues from it.
        store: false,
      })
      const value = response.output_parsed
      if (value === null) {
        throw new Error(
          `${modelId} gave no ${name} (status ${response.status}, ` +
            `${response.incomplete_details?.reason ?? "possibly a refusal"})`,
        )
      }
      return {
        value,
        usage: toTurnUsage(modelId, response.usage, {
          calls: 0,
          perCallUsd: 0,
        }),
      }
    },
  }
}
