import type { EngineId } from "@/shared/domain"

/** The company that bills each answer engine's calls. */
export const engineProviders: Record<EngineId, string> = {
  chatgpt: "OpenAI",
  gemini: "Google",
}

/** How the report names each answer engine. */
export const engineNames: Record<EngineId, string> = {
  chatgpt: "ChatGPT",
  gemini: "Gemini",
}
