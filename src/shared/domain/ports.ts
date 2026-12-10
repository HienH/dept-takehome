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

export interface FxRateSource {
  usdToGbp(): Promise<FxRate>
}
