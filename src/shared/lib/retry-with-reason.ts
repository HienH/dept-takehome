import type { z } from "zod"
import {
  AccountRefused,
  addUsage,
  noUsage,
  UnusableReply,
  type StructuredModel,
  type TurnUsage,
} from "../domain"
import { withRetry } from "./retry"

/** Thrown when every attempt failed; `usage` sums every paid attempt, so its cost is kept. */
export class StructuredCallFailed extends Error {
  constructor(
    readonly usage: TurnUsage,
    cause: unknown,
  ) {
    super(cause instanceof Error ? cause.message : String(cause), { cause })
    this.name = "StructuredCallFailed"
  }
}

/**
 * One structured call through the retry wrapper. A reply that `problem`
 * rejects is asked again with the reason in the next prompt, so the reason
 * must never quote anything that may not be sent to the model.
 */
export async function retryWithReason<T>(input: {
  model: StructuredModel
  schema: z.ZodType<T>
  name: string
  prompt: (rejection: string | null) => { system: string; prompt: string }
  problem: (value: T) => string | null
}): Promise<{ value: T; usage: TurnUsage }> {
  const { model, schema, name, prompt, problem } = input
  let usage = noUsage
  let rejection: string | null = null
  try {
    const value = await withRetry(
      async () => {
        let reply: { value: T; usage: TurnUsage }
        try {
          reply = await model.generate({ ...prompt(rejection), schema, name })
        } catch (error) {
          // A paid reply that cannot be used still cost money.
          if (error instanceof UnusableReply) {
            usage = addUsage(usage, error.usage)
          }
          throw error
        }
        usage = addUsage(usage, reply.usage)
        rejection = problem(reply.value)
        if (rejection !== null) throw new Error(rejection)
        return reply.value
      },
      {
        retryable: (error) =>
          !(error instanceof UnusableReply) || error.retryable,
      },
    )
    return { value, usage }
  } catch (error) {
    // Refused before any reply, so there is no usage to keep.
    if (error instanceof AccountRefused) throw error
    throw new StructuredCallFailed(usage, error)
  }
}
