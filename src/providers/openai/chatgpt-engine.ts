import type {
  Response,
  ResponseFunctionWebSearch,
  WebSearchTool,
} from "openai/resources/responses/responses"
import type {
  AnswerEngine,
  Citation,
  City,
  EngineTurn,
} from "../../shared/domain"
import { chatGptUserLocation, models, searchPrices } from "../../shared/config"
import { createClient } from "./client"
import { toTurnUsage } from "./usage"

const modelId = models.engines.chatgpt

/** ChatGPT through the Responses API, with web search located in `city`. */
export function createChatGptEngine(apiKey: string, city: City): AnswerEngine {
  const client = createClient(apiKey)
  const userLocation = chatGptUserLocation(city)
  const tools: WebSearchTool[] = [
    { type: "web_search", user_location: userLocation },
  ]

  async function ask(
    input: string,
    previousResponseId: string | null,
  ): Promise<EngineTurn> {
    const response = await client.responses.create({
      model: modelId,
      input,
      tools,
      // Turn 1 forces a search; turn 2 lets the model decide, as a user would see.
      tool_choice: previousResponseId ? "auto" : "required",
      previous_response_id: previousResponseId,
      include: ["web_search_call.action.sources"],
      // Turn 2 continues from the stored turn 1.
      store: true,
    })
    return toEngineTurn(response, userLocation)
  }

  return {
    id: "chatgpt",
    firstTurn: (question) => ask(question, null),
    followUp: async (previous, text) => {
      if (previous.continuation.engine !== "chatgpt") {
        throw new Error("ChatGPT can only continue a ChatGPT conversation")
      }
      return ask(text, previous.continuation.responseId)
    },
  }
}

function toEngineTurn(response: Response, locationSent: unknown): EngineTurn {
  if (response.status !== "completed") {
    throw new Error(
      `ChatGPT reply ${response.id} is ${response.status}: ${replyProblem(response)}`,
    )
  }
  const searches = webSearchCalls(response)

  return {
    text: response.output_text,
    citations: urlCitations(response),
    searchRan: searches.some((call) => call.status === "completed"),
    searchQueries: searches.flatMap(searchQueries),
    usage: toTurnUsage(modelId, response.usage, {
      calls: searches.length,
      perCallUsd: searchPrices.chatgptPerCallUsd,
    }),
    locationSent,
    modelId,
    modelReported: response.model,
    continuation: { engine: "chatgpt", responseId: response.id },
    raw: response,
  }
}

function replyProblem(response: Response): string {
  return (
    response.error?.message ??
    response.incomplete_details?.reason ??
    "no reason given"
  )
}

function webSearchCalls(response: Response): ResponseFunctionWebSearch[] {
  return response.output.filter(
    (item): item is ResponseFunctionWebSearch =>
      item.type === "web_search_call",
  )
}

function searchQueries(call: ResponseFunctionWebSearch): string[] {
  if (call.action.type !== "search") return []
  return call.action.queries ?? (call.action.query ? [call.action.query] : [])
}

/** Every `url_citation` in the answer, once per URL, in the order cited. */
function urlCitations(response: Response): Citation[] {
  const byUrl = new Map<string, Citation>()
  for (const item of response.output) {
    if (item.type !== "message") continue
    for (const content of item.content) {
      if (content.type !== "output_text") continue
      for (const annotation of content.annotations) {
        if (annotation.type !== "url_citation" || byUrl.has(annotation.url)) {
          continue
        }
        byUrl.set(annotation.url, {
          url: annotation.url,
          domain: domainOf(annotation.url),
          title: annotation.title || null,
          resolved: true,
        })
      }
    }
  }
  return [...byUrl.values()]
}

/** "https://www.specsavers.co.uk/book" becomes "specsavers.co.uk". */
function domainOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "")
}
