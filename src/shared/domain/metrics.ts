import { z } from "zod"
import { EngineIdSchema } from "./answers"
import { QuestionRoleSchema } from "./questions"

/** A share always travels with its counts. `share` is null when total is 0. */
export const RateSchema = z.object({
  count: z.number().int(),
  total: z.number().int(),
  share: z.number().nullable(),
})
export type Rate = z.infer<typeof RateSchema>

/** SPEC decision 3: sum(volume x rate) / sum(volume), weighted questions only. */
export const WeightedRateSchema = z.object({
  share: z.number().nullable(),
  totalVolume: z.number().int(),
  largestQuestionId: z.string().nullable(),
  largestWeightShare: z.number().nullable(),
})
export type WeightedRate = z.infer<typeof WeightedRateSchema>

const PlainAndWeightedSchema = z.object({
  plain: RateSchema,
  weighted: WeightedRateSchema,
})

export const StabilitySchema = z.enum(["always", "unstable", "never"])
export type Stability = z.infer<typeof StabilitySchema>

/** One question's searches, the share of answers leaving the brand out, and the estimates from them. */
const DemandRowSchema = z.object({
  questionId: z.string(),
  volume: z.number().int(),
  leftOut: RateSchema,
  /** Null when no run of this question counted. */
  searchesAtRisk: z.number().nullable(),
  cpcGbp: z.number().nullable(),
  gbpAtRisk: z.number().nullable(),
})

export const MetricsFileSchema = z.object({
  headline: z.object({
    named: PlainAndWeightedSchema,
    picked: PlainAndWeightedSchema,
  }),
  perEngine: z.array(
    z.object({
      engine: EngineIdSchema,
      named: PlainAndWeightedSchema,
      picked: PlainAndWeightedSchema,
    }),
  ),
  perQuestion: z.array(
    z.object({
      questionId: z.string(),
      role: QuestionRoleSchema,
      engines: z.array(
        z.object({
          engine: EngineIdSchema,
          named: RateSchema,
          /** Null when no run of this question counted on this engine. */
          stability: StabilitySchema.nullable(),
        }),
      ),
    }),
  ),
  baseline: z.object({
    picked: z.number().int(),
    total: z.number().int(),
    winners: z.array(z.object({ name: z.string(), count: z.number().int() })),
  }),
  /** Other businesses named in turn 1, in how many counted answers each. */
  namedInstead: z.array(
    z.object({ name: z.string(), count: z.number().int() }),
  ),
  /** Third-party sites cited in answers the brand lost, in how many answers each. */
  trustedSites: z.array(
    z.object({ domain: z.string(), count: z.number().int() }),
  ),
  /** Why others were picked, by theme, in how many lost answers each. */
  reasonThemes: z.array(
    z.object({
      name: z.string(),
      count: z.number().int(),
      reasons: z.array(z.string()),
      winners: z.array(z.object({ name: z.string(), count: z.number().int() })),
    }),
  ),
  whoWonInstead: z.array(
    z.object({
      name: z.string(),
      count: z.number().int(),
      reasons: z.array(z.string()),
      domains: z.array(z.string()),
    }),
  ),
  /** Score 0 to 2 from the API answers, "what the API answer showed". */
  bookability: z.object({
    noLink: z.number().int(),
    brandSite: z.number().int(),
    bookingPage: z.number().int(),
    notNamed: z.number().int(),
  }),
  /** Estimates: volume x left-out rate, weighted questions only. */
  demandAtRisk: z.object({
    perQuestion: z.array(DemandRowSchema),
    total: z.object({
      /** Sum over the questions with a measured left-out rate. */
      searchesAtRisk: z.number(),
      /** Null when a question with searches at risk has no CPC. */
      gbpAtRisk: z.number().nullable(),
      questionsWithoutCpc: z.number().int(),
    }),
  }),
  /**
   * Separate questions ("opticians near me"), worked out like demand at risk
   * but never added to its total or the headline.
   */
  widerDemand: z.array(DemandRowSchema),
  mustWinMisses: z.array(z.string()),
  /** Each must-win question's answers that left the brand out, by model. */
  mustWinByEngine: z.array(
    z.object({
      questionId: z.string(),
      engine: EngineIdSchema,
      leftOut: RateSchema,
    }),
  ),
  collected: z.object({
    expectedRuns: z.number().int(),
    collectedRuns: z.number().int(),
  }),
  excluded: z.object({
    separate: z.number().int(),
    noSearch: z.number().int(),
    /** A turn failed after retries and has a failure file. */
    failed: z.number().int(),
    /** A turn has neither a raw nor a failure file, e.g. the call cap stopped the run. */
    notCollected: z.number().int(),
    /** Label result ok: false, or no label file. */
    labelFailed: z.number().int(),
    awaitingHandCheck: z.number().int(),
  }),
  labelAgreement: RateSchema,
  evalScore: z
    .object({
      brandNamed: RateSchema,
      pick: RateSchema,
      bookability: RateSchema,
    })
    .nullable(),
  cost: z.object({
    testedUsd: z.number(),
    helperUsd: z.number(),
    calls: z.object({ tested: z.number().int(), helper: z.number().int() }),
    /** Each tested model's calls (every attempt) and cost. */
    byEngine: z.array(
      z.object({
        engine: EngineIdSchema,
        calls: z.number().int(),
        usd: z.number(),
      }),
    ),
  }),
})
export type MetricsFile = z.infer<typeof MetricsFileSchema>
