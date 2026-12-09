import {
  GoogleGenAI,
  type Content,
  type GenerateContentResponse,
} from "@google/genai"
import { models, prices, run, searchPrices } from "../../shared/config"
import type { AnswerEngine, EngineTurn, TurnUsage } from "../../shared/domain"
import { resolveCitations } from "./citations"

const modelId = models.engines.gemini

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
    const response = await ai.models.generateContent({
      model: modelId,
      contents,
      config: { tools },
    })
    return toEngineTurn(response, contents)
  }

  return {
    id: "gemini",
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
  if (!candidate?.content) {
    const reason = candidate?.finishReason ?? "no candidate"
    throw new Error(`Gemini returned no answer (${reason})`)
  }
  const grounding = candidate.groundingMetadata
  const searchQueries = grounding?.webSearchQueries ?? []
  return {
    text: response.text ?? "",
    citations: await resolveCitations(grounding?.groundingChunks ?? []),
    searchRan: searchQueries.length > 0,
    searchQueries,
    usage: usageOf(response, searchQueries.length),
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
 * Tool-use prompt tokens are billed as input and thinking as output. The
 * billed search count is not in the response, so every query in
 * `webSearchQueries` is priced at the paid rate (the monthly free allowance is
 * ignored) and the cost is marked estimated.
 */
function usageOf(
  response: GenerateContentResponse,
  searchCalls: number,
): TurnUsage {
  const usage = response.usageMetadata
  const inputTokens =
    (usage?.promptTokenCount ?? 0) + (usage?.toolUsePromptTokenCount ?? 0)
  const reasoningTokens = usage?.thoughtsTokenCount ?? 0
  const outputTokens = (usage?.candidatesTokenCount ?? 0) + reasoningTokens
  const price = prices[modelId]
  const tokenCostUsd =
    (inputTokens * price.inputPerMTok + outputTokens * price.outputPerMTok) /
    1_000_000
  return {
    inputTokens,
    outputTokens,
    reasoningTokens,
    searchCalls,
    costUsd: tokenCostUsd + searchCalls * searchPrices.geminiPerQueryUsd,
    searchCostEstimated: true,
  }
}
