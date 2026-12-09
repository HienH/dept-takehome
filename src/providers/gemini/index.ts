import type { AnswerEngine } from "../../shared/domain"

/** Gemini with Google Search grounding. No location setting exists. */
export function createGeminiEngine(_apiKey: string): AnswerEngine {
  throw new Error("not implemented")
}
