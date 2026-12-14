import type { City, EngineId } from "../domain"

export { specsaversEyeTest } from "./audits/specsavers-eye-test"

/** Exact model ids, never "latest". */
export const models = {
  engines: { chatgpt: "gpt-6-luna", gemini: "gemini-4-hydrogen" },
  // Sonnet for the simple jobs, Opus where the job needs reasoning (the plan).
  drafter: "claude-sonnet-5-5",
  grouper: "claude-sonnet-5-5",
  labeller: "claude-sonnet-5-5",
  merger: "claude-sonnet-5-5",
  planner: "claude-opus-5-5",
} as const satisfies {
  engines: Record<EngineId, string>
  drafter: string
  grouper: string
  labeller: string
  merger: string
  planner: string
}

/** Every model id above; `prices` must cover exactly these. */
export type ModelId =
  | (typeof models.engines)[EngineId]
  | (typeof models)["drafter" | "grouper" | "labeller" | "merger" | "planner"]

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
  /** Turn 3 on must-win questions only, asked after the two measured turns. */
  mustWinFollowUpText: "Why didn't you mention {brand}?",
}

export const retry = { tries: 3, waitMs: 2_000 }

/** Every saved date-time is UK time. */
export const ukTimeZone = "Europe/London"

export const questionLimits = {
  maxFromSearch: 10,
  maxOwn: 5,
}

export const promptVersions = {
  labeller: "labeller-v2",
  merger: "merger-v2",
  planner: "planner-v1",
}

export const paths = {
  auditsDir: "data/audits",
  envFile: ".env.local",
  /** DataForSEO's free Google Ads locations list for GB. */
  locationsCache: "data/dataforseo/locations-gb.json",
}

/** DataForSEO calls and the settings of every city added (UK cities only). */
export const dataForSeo = {
  // Keywords For Keywords: up to 20 seed searches, $0.09 a call (SPEC step 4 decision 8).
  ideasMaxSeeds: 20,
  ideasPerCallUsd: 0.09,
  /**
   * The grouper gets only the biggest suggestions by monthly volume: it copies
   * every search back, and one reply holds a few hundred. The set uses at most
   * questionLimits.maxFromSearch groups, so the long tail never makes the cut.
   */
  groupMaxSearches: 200,
  volumePerCallUsd: 0.09,
  country: "GB",
  languageCode: "en",
  timezone: ukTimeZone,
}

/** Saved live volume replies, replayed instead of a paid call when they cover every search. */
export const savedKeywordChecks: { locationCode: number; file: string }[] = [
  { locationCode: 1006886, file: "data/keyword-check/london-2026-12-09.json" },
]

/** The local screens under /audits exist only when this env flag is "1". */
export const localAudits = {
  envFlag: "LOCAL_AUDITS",
  /** Set by `npm run local` when its key check failed: what failed. */
  keysFailedEnv: "KEYS_FAILED",
  progressPollMs: 3000,
}

/** The npm scripts a local screen may start. */
export const pipelineScripts = [
  "locations",
  "set-suggest",
  "set-draft",
  "city-add",
  "audit-run",
] as const
export type PipelineScript = (typeof pipelineScripts)[number]

/**
 * Tokens per call behind every cost estimate shown before a paid action.
 * Guesses until a real run gives averages; reasoning tokens count as output.
 */
export const estimateAssumptions = {
  testedCall: { input: 8_000, cachedInput: 0, output: 1_500 },
  labellerCall: { input: 3_000, cachedInput: 0, output: 600 },
  groupCall: { input: 4_000, cachedInput: 0, output: 3_000 },
  draftCall: { input: 3_000, cachedInput: 0, output: 1_500 },
  planCall: { input: 40_000, cachedInput: 0, output: 6_000 },
  mergeCall: { input: 5_000, cachedInput: 0, output: 1_500 },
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
