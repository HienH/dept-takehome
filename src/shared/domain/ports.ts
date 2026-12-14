import type { z } from "zod"
import type { EngineId, EngineTurn, TurnUsage } from "./answers"
import type { FxRate, KeywordMetric } from "./keywords"
import type { DataForSeoLocation } from "./locations"

/** Search volume and CPC for keywords in one location. */
export interface KeywordVolumeSource {
  /** "saved" replays a stored response instead of making a paid call. */
  kind: "live" | "saved"
  fetch(
    keywords: string[],
    locationCode: number,
    languageCode: string,
  ): Promise<{
    metrics: KeywordMetric[]
    costUsd: number
    /** When the data was fetched from DataForSEO, not when it was replayed. */
    fetchedAt: string
    raw: unknown
  }>
}

/** Related searches with volume and CPC for seed searches in one location. */
export interface KeywordIdeasSource {
  ideas(
    seeds: string[],
    locationCode: number,
    languageCode: string,
  ): Promise<{
    metrics: KeywordMetric[]
    costUsd: number
    fetchedAt: string
    raw: unknown
  }>
}

/** The locations a country's cities can be picked from. */
export interface LocationSource {
  list(countryIso: string): Promise<DataForSeoLocation[]>
}

/** One two-turn conversation with web search. */
export interface AnswerEngine {
  id: EngineId
  /** The exact model id this engine sends, saved with the run settings. */
  modelId: string
  firstTurn(question: string): Promise<EngineTurn>
  followUp(previous: EngineTurn, text: string): Promise<EngineTurn>
}

/** A prompt in, a zod-validated object out. An invalid reply throws. */
export interface StructuredModel {
  modelId: string
  generate<T>(input: {
    system: string
    prompt: string
    schema: z.ZodType<T>
    name: string
  }): Promise<{ value: T; usage: TurnUsage }>
}

/**
 * A paid reply that cannot be used. It keeps the reply's usage, so its cost is
 * not lost, and says whether asking again can help: a reply cut off at the
 * length limit is cut off again.
 */
export class UnusableReply extends Error {
  constructor(
    message: string,
    readonly usage: TurnUsage,
    readonly retryable: boolean,
  ) {
    super(message)
    this.name = "UnusableReply"
  }
}

/**
 * A paid service refused the call because of the account: the key was
 * rejected or the credit ran out. Asking again cannot help, so it is never
 * retried.
 */
export class AccountRefused extends Error {
  private constructor(message: string) {
    super(message)
    this.name = "AccountRefused"
  }

  static keyFailed(service: string, keyNames: string): AccountRefused {
    return new AccountRefused(
      `${service} key failed. Check ${keyNames} in .env.local, then restart npm run local.`,
    )
  }

  static outOfCredit(service: string, topUpUrl: string): AccountRefused {
    return new AccountRefused(
      `${service} is out of credit. Top up at ${topUpUrl}, then try again.`,
    )
  }
}

export interface FxRateSource {
  usdToGbp(): Promise<FxRate>
}
