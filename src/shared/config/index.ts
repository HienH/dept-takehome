import type { City, EngineId } from "../domain"

export { specsaversEyeTestLondon } from "./audits/specsavers-eye-test-london"

/** Exact model ids, never "latest". */
export const models = {
  engines: { chatgpt: "gpt-6-luna", gemini: "gemini-4-hydrogen" },
  drafter: "gpt-6.2-astra",
  labeller: "claude-sonnet-5-5",
  merger: "claude-sonnet-5-5",
  planner: "claude-opus-5-5",
} as const satisfies {
  engines: Record<EngineId, string>
  drafter: string
  labeller: string
  merger: string
  planner: string
}

/** How the report names each tested engine. */
export const engineNames: Record<EngineId, string> = {
  chatgpt: "ChatGPT",
  gemini: "Gemini",
}

/** Every model id above; `prices` must cover exactly these. */
export type ModelId =
  | (typeof models.engines)[EngineId]
  | (typeof models)["drafter" | "labeller" | "merger" | "planner"]

export interface ModelPrice {
  inputPerMTok: number
  outputPerMTok: number
  /** Only where the provider reports cached tokens and publishes a price. */
  cachedInputPerMTok?: number
  /** Writing to the prompt cache, where the provider bills it apart from input. */
  cacheWritePerMTok?: number
}

/** USD, standard tier, checked on 2026-12-09. */
export const prices: Record<ModelId, ModelPrice> = {
  // https://developers.openai.com/api/docs/pricing
  // Cache writes at the default 30-minute lifetime, 1.25x input:
  // https://developers.openai.com/api/docs/guides/prompt-caching
  "gpt-6-luna": {
    inputPerMTok: 0.1,
    cachedInputPerMTok: 0.01,
    cacheWritePerMTok: 0.125,
    outputPerMTok: 0.5,
  },
  "gpt-6.2-astra": {
    inputPerMTok: 8,
    cachedInputPerMTok: 0.4,
    cacheWritePerMTok: 10,
    outputPerMTok: 40,
  },
  // https://aistudio.google.com/docs/pricing (paid tier, thinking billed as
  // output, cached input is implicit caching only)
  "gemini-4-hydrogen": {
    inputPerMTok: 1.5,
    cachedInputPerMTok: 0.075,
    outputPerMTok: 7.5,
  },
  // https://platform.claude.com/docs/en/about-claude/pricing
  "claude-sonnet-5-5": {
    inputPerMTok: 2,
    cachedInputPerMTok: 0.1,
    outputPerMTok: 10,
  },
  "claude-opus-5-5": {
    inputPerMTok: 4,
    cachedInputPerMTok: 0.2,
    outputPerMTok: 20,
  },
}

/** Search pricing, same sources and date as `prices`. */
export const searchPrices = {
  // $10 per 1,000 web search calls; search content tokens billed at model rates.
  chatgptPerCallUsd: 10 / 1000,
  // $14 per 1,000 grounded queries after 5,000 free a month. The billed count
  // is not in the response, so Gemini search cost is always an estimate.
  geminiPerQueryUsd: 14 / 1000,
  geminiFreeQueriesPerMonth: 5000,
}

export const run = {
  runsPerQuestion: 3,
  /** Calls to the two tested models per run folder, retries included. */
  callCap: 300,
  concurrency: 3,
  /** Search calls are slow. */
  timeoutMs: 180_000,
  /** Resolving one Gemini grounding redirect link. */
  redirectTimeoutMs: 15_000,
  followUpText: "Which one should I pick, and why?",
}

export const retry = { tries: 3, waitMs: 2_000 }

/** 10:00 to 16:00 UK time, Monday (1) to Friday (5). Checked once, at start. */
export const runWindow = {
  timezone: "Europe/London",
  startHour: 10,
  endHour: 16,
  days: [1, 2, 3, 4, 5],
}

export const questionLimits = {
  maxFromSearch: 10,
  maxOwn: 5,
}

export const promptVersions = {
  drafter: "drafter-v1",
  labeller: "labeller-v1",
  merger: "merger-v1",
  planner: "planner-v1",
}

export const paths = {
  auditsDir: "data/audits",
  envFile: ".env.local",
}

/** The ChatGPT web search `user_location`; without it search defaults to the US. */
export function chatGptUserLocation(city: City) {
  return {
    type: "approximate",
    country: city.country,
    city: city.name,
    region: city.region,
    timezone: city.timezone,
  } as const
}
