import {
  FinishReason,
  GoogleGenAI,
  type Content,
  type GenerateContentResponse,
  type GenerateContentResponseUsageMetadata,
} from "@google/genai"
import { models, run, searchPrices } from "../../shared/config"
import { tokenCostUsd } from "../../shared/config/pricing"
import type { AnswerEngine, EngineTurn, TurnUsage } from "../../shared/domain"
import {
  hasAuthStatus,
  refuseOnAuthFailure,
} from "../../shared/lib/refuse-on-auth-failure"
import { resolveCitations } from "./citations"

const modelId = models.engines.gemini

/** Gemini answers a bad key with HTTP 400 and this reason, not 401. */
function isBadKey(error: unknown): boolean {
  return (
    hasAuthStatus(error) ||
    (error instanceof Error && error.message.includes("API_KEY_INVALID"))
  )
}

/** Sent on both turns. Search cannot be forced on this API. */
const tools = [{ googleSearch: {} }]

/** Gemini with Google Search grounding. No location setting exists. */
export function createGeminiEngine(apiKey: string): AnswerEngine {
  // No `retryOptions`, so the SDK makes one attempt; stages own the retries.
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: run.timeoutMs },
  })

  async function send(history: Content[], text: string): Promise<EngineTurn> {
    const contents = [...history, { role: "user", parts: [{ text }] }]
    const response = await refuseOnAuthFailure(
      "Gemini",
      "GEMINI_API_KEY",
      () =>
        ai.models.generateContent({
          model: modelId,
          contents,
          config: { tools },
        }),
      isBadKey,
    )
    return toEngineTurn(response, contents)
  }

  return {
    id: "gemini",
    modelId,
    firstTurn: (question) => send([], question),
    followUp: (previous, text) => send(historyOf(previous), text),
  }
}

/** Turn 2 is rebuilt from the saved turn alone, so it works after a restart. */
function historyOf(previous: EngineTurn): Content[] {
  if (previous.continuation.engine !== "gemini") {
    throw new Error("Gemini cannot continue a turn from another engine")
  }
  // Written by `toEngineTurn` below, so it holds Gemini `Content` objects.
  return previous.continuation.history as Content[]
}

async function toEngineTurn(
  response: GenerateContentResponse,
  contents: Content[],
): Promise<EngineTurn> {
  const candidate = response.candidates?.[0]
  // `text` joins the text parts and leaves out thought parts.
  const text = response.text ?? ""
  // Anything but a normal stop (SAFETY, MAX_TOKENS, RECITATION...) is a failed turn.
  if (
    candidate?.finishReason !== FinishReason.STOP ||
    !candidate.content ||
    !text
  ) {
    const reason = candidate?.finishReason ?? "no candidate"
    throw new Error(`Gemini gave no complete answer (${reason})`)
  }
  const grounding = candidate.groundingMetadata
  const searchQueries = grounding?.webSearchQueries ?? []
  return {
    text,
    citations: await resolveCitations(grounding?.groundingChunks ?? []),
    searchRan: searchQueries.length > 0,
    searchQueries,
    usage: toTurnUsage(response.usageMetadata, searchQueries.length),
    locationSent: null,
    modelId,
    modelReported: response.modelVersion ?? "not reported",
    // The model reply keeps its thought signatures, which turn 2 sends back.
    continuation: {
      engine: "gemini",
      history: [...contents, candidate.content],
    },
    raw: response,
  }
}

/**
 * `promptTokenCount` includes the implicit cache hits (`cachedContentTokenCount`).
 * Tool-use prompt tokens are billed as input and thinking as output. The
 * billed search count is not in the response, so every query in
 * `webSearchQueries` is priced at the paid rate (the monthly free allowance is
 * ignored) and the cost is marked estimated.
 */
function toTurnUsage(
  usage: GenerateContentResponseUsageMetadata | undefined,
  searchCalls: number,
): TurnUsage {
  if (!usage) throw new Error("Gemini reply has no usage")
  const cachedInput = usage.cachedContentTokenCount ?? 0
  const inputTokens =
    (usage.promptTokenCount ?? 0) + (usage.toolUsePromptTokenCount ?? 0)
  const reasoningTokens = usage.thoughtsTokenCount ?? 0
  const outputTokens = (usage.candidatesTokenCount ?? 0) + reasoningTokens
  const tokenCost = tokenCostUsd(modelId, {
    input: inputTokens - cachedInput,
    cachedInput,
    output: outputTokens,
  })
  return {
    inputTokens,
    outputTokens,
    reasoningTokens,
    searchCalls,
    costUsd: tokenCost + searchCalls * searchPrices.geminiPerQueryUsd,
    searchCostEstimated: true,
  }
}
