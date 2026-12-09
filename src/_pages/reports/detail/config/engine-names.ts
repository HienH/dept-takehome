import type { EngineId } from "@/shared/domain"

/** How the report names each answer engine. */
export const engineNames: Record<EngineId, string> = {
  chatgpt: "ChatGPT",
  gemini: "Gemini",
}
