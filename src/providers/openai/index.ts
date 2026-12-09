import type { AnswerEngine, City, StructuredModel } from "../../shared/domain"

/** ChatGPT through the Responses API, with web search located in `city`. */
export function createChatGptEngine(
  _apiKey: string,
  _city: City,
): AnswerEngine {
  throw new Error("not implemented")
}

/** The question drafter. */
export function createOpenAiStructured(
  _apiKey: string,
  _modelId: string,
): StructuredModel {
  throw new Error("not implemented")
}
