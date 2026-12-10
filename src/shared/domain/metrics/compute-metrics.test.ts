import { describe, expect, it } from "vitest"
import { answerId } from "../answers"
import type {
  EngineId,
  FailedTurnFile,
  RawTurnFile,
  TurnUsage,
} from "../answers"
import type { EvalResult } from "../eval"
import type { KeywordGroupResult } from "../keywords"
import type { Bookability, HandChecksFile, LabelFile } from "../labels"
import type { Question, QuestionRole } from "../questions"
import { computeMetrics } from "./compute-metrics"
import type { ComputeMetricsInput } from "./compute-metrics"

// Fixtures: one question, one engine and one run number make one answer.

function question(
  id: string,
  role: QuestionRole,
  volume: number | null,
  mustWin = false,
): Question {
  return {
    id,
    text: `${id} in London?`,
    groupId: id,
    source: "search",
    role,
    volume,
    lowConfidence: false,
    mustWin,
  }
}

function usage(costUsd: number): TurnUsage {
  return {
    inputTokens: 0,
    outputTokens: 0,
    reasoningTokens: 0,
    searchCalls: 0,
    costUsd,
    searchCostEstimated: false,
  }
}

interface AnswerOptions {
  named?: boolean
  aiNamed?: boolean
  bookability?: Bookability
  businesses?: string[]
  pick?: string
  pickIsBrand?: boolean
  reasons?: string[]
  domains?: string[]
  searchRan?: boolean
  turn2Missing?: boolean
  labelFailed?: boolean
  costUsd?: number
  attempts?: number
}

interface Answer {
  raws: RawTurnFile[]
  label: LabelFile
}

function rawTurn(
  id: string,
  questionId: string,
  engine: EngineId,
  run: number,
  turn: 1 | 2,
  options: AnswerOptions,
): RawTurnFile {
  return {
    answerId: id,
    questionId,
    engine,
    run,
    turn,
    ukDateTime: "2026-12-09T10:00:00+00:00",
    prompt: "prompt",
    attempts: options.attempts ?? 1,
    reply: {
      text: "reply",
      citations: (options.domains ?? []).map((domain) => ({
        url: `https://${domain}/`,
        domain,
        title: null,
        resolved: true,
      })),
      searchRan: turn === 1 ? (options.searchRan ?? true) : true,
      searchQueries: [],
      usage: usage(options.costUsd ?? 0),
      locationSent: null,
      modelId: engine,
      modelReported: engine,
      continuation: { engine: "chatgpt", responseId: "r" },
      raw: {},
    },
  }
}

function answer(
  q: Question,
  engine: EngineId,
  run: number,
  options: AnswerOptions = {},
): Answer {
  const id = answerId(q.id, engine, run)
  const named = options.named ?? false
  const aiNamed = options.aiNamed ?? named
  const raws = [rawTurn(id, q.id, engine, run, 1, options)]
  if (!options.turn2Missing)
    raws.push(rawTurn(id, q.id, engine, run, 2, options))
  const label: LabelFile = {
    answerId: id,
    labellerModel: "claude-sonnet-5-5",
    promptVersion: "v1",
    labelledAt: "2026-12-09T11:00:00+00:00",
    usage: usage(0.01),
    result: options.labelFailed
      ? { ok: false, error: "invalid reply" }
      : {
          ok: true,
          turn1: {
            brandNamedCode: named,
            brandNamedAi: aiNamed,
            brandCitedCode: false,
            needsHandCheck: named !== aiNamed,
            businesses: options.businesses ?? [],
            bookabilityFromUrls: options.bookability ?? 0,
            claims: [],
          },
          turn2: {
            pick: options.pick ?? (named ? "Specsavers" : "Boots"),
            pickIsBrand: options.pickIsBrand ?? false,
            reasons: options.reasons ?? [],
          },
        },
  }
  return { raws, label }
}

function input(
  questions: Question[],
  answers: Answer[],
  extra: Partial<ComputeMetricsInput> = {},
): ComputeMetricsInput {
  return {
    questions,
    runsPerQuestion: 1,
    labels: answers.map((a) => a.label),
    raws: answers.flatMap((a) => a.raws),
    failures: [],
    handChecks: [],
    competitors: {
      chains: [],
      themes: [],
      mergeModel: "m",
      promptVersion: "merger-v1",
      usage: usage(0),
    },
    brand: "Specsavers",
    groups: [],
    evalResult: null,
    otherHelperUsage: [],
    ...extra,
  }
}

function group(id: string, cpcGbp: number | null): KeywordGroupResult {
  return {
    id,
    label: id,
    keywords: [],
    volume: null,
    cpcUsd: null,
    cpcGbp,
    lowConfidence: false,
  }
}

describe("computeMetrics headline rates", () => {
  const big = question("big", "weighted", 900)
  const small = question("small", "weighted", 100)
  const rare = question("rare", "counted", 30)
  const metrics = computeMetrics(
    input(
      [big, small, rare],
      [
        answer(big, "chatgpt", 1, { named: true }),
        answer(big, "gemini", 1),
        answer(small, "chatgpt", 1, { named: true, pickIsBrand: true }),
        answer(small, "gemini", 1, { named: true }),
        answer(rare, "chatgpt", 1),
        answer(rare, "gemini", 1),
      ],
    ),
  )

  it("counts plain rates over weighted and counted questions", () => {
    expect(metrics.headline.named.plain).toEqual({
      count: 3,
      total: 6,
      share: 0.5,
    })
    expect(metrics.headline.picked.plain).toEqual({
      count: 1,
      total: 6,
      share: 1 / 6,
    })
  })

  it("weights each weighted question's pooled rate by its volume", () => {
    // (900 x 1/2 + 100 x 2/2) / 1000
    expect(metrics.headline.named.weighted).toEqual({
      share: 0.55,
      totalVolume: 1000,
      largestQuestionId: "big",
      largestWeightShare: 0.9,
    })
    // (100 x 1/2) / 1000
    expect(metrics.headline.picked.weighted.share).toBeCloseTo(0.05)
  })

  it("splits the same numbers by engine", () => {
    const [chatgpt, gemini] = metrics.perEngine
    expect(chatgpt?.engine).toBe("chatgpt")
    expect(chatgpt?.named.plain).toMatchObject({ count: 2, total: 3 })
    expect(gemini?.named.plain).toMatchObject({ count: 1, total: 3 })
    // Gemini: big 0/1, small 1/1, so (900 x 0 + 100 x 1) / 1000
    expect(gemini?.named.weighted.share).toBeCloseTo(0.1)
  })
})

describe("computeMetrics exclusions", () => {
  const separate = question("near-me", "separate", 8100)
  const failed = question("failed", "weighted", 100)
  const noSearch = question("no-search", "weighted", 100)
  const labelFailed = question("label-failed", "weighted", 100)
  const disputed = question("disputed", "weighted", 100)
  const ok = question("ok", "counted", 20)
  const questions = [separate, failed, noSearch, labelFailed, disputed, ok]
  const failures: FailedTurnFile[] = [
    {
      answerId: answerId("failed", "chatgpt", 1),
      turn: 2,
      ukDateTime: "2026-12-09T10:00:00+00:00",
      attempts: 3,
      error: "timeout",
    },
  ]
  const answers = [
    answer(separate, "chatgpt", 1, { named: true, pickIsBrand: true }),
    answer(separate, "gemini", 1),
    answer(failed, "chatgpt", 1, { turn2Missing: true }),
    answer(noSearch, "chatgpt", 1, { searchRan: false }),
    answer(labelFailed, "chatgpt", 1, { labelFailed: true }),
    answer(disputed, "chatgpt", 1, { named: false, aiNamed: true }),
    answer(ok, "chatgpt", 1, { named: true }),
    answer(ok, "gemini", 1),
  ]
  const metrics = computeMetrics(input(questions, answers, { failures }))

  it("counts each exclusion reason once per run", () => {
    // Gemini was never called for failed, no-search, label-failed or
    // disputed (as when the call cap stops a run), so those are not collected.
    expect(metrics.excluded).toEqual({
      separate: 2,
      failed: 1,
      notCollected: 4,
      noSearch: 1,
      labelFailed: 1,
      awaitingHandCheck: 1,
    })
    expect(metrics.collected).toEqual({ expectedRuns: 12, collectedRuns: 7 })
  })

  it("leaves excluded runs out of the headline", () => {
    expect(metrics.headline.named.plain).toEqual({
      count: 1,
      total: 2,
      share: 0.5,
    })
    expect(metrics.headline.named.weighted.share).toBeNull()
  })

  it("works out separate questions like demand at risk, kept out of the total", () => {
    expect(metrics.widerDemand).toEqual([
      {
        questionId: "near-me",
        volume: 8100,
        leftOut: { count: 1, total: 2, share: 0.5 },
        searchesAtRisk: 4050,
        cpcGbp: null,
        gbpAtRisk: null,
      },
    ])
  })
})

describe("computeMetrics hand checks and bookability", () => {
  const q = question("q", "weighted", 100)
  const disputed = answer(q, "chatgpt", 1, {
    named: false,
    aiNamed: true,
    bookability: 2,
  })
  const notNamed = answer(q, "gemini", 1, { bookability: 1 })

  it("waits for a hand check when code and Claude disagree", () => {
    const metrics = computeMetrics(input([q], [disputed, notNamed]))
    expect(metrics.excluded.awaitingHandCheck).toBe(1)
    expect(metrics.bookability).toEqual({
      noLink: 0,
      brandSite: 0,
      bookingPage: 0,
      notNamed: 1,
    })
  })

  it("lets the hand check decide named, and bookability follows it", () => {
    const handChecks: HandChecksFile = [
      { answerId: disputed.label.answerId, brandNamed: true },
    ]
    const metrics = computeMetrics(
      input([q], [disputed, notNamed], { handChecks }),
    )
    expect(metrics.excluded.awaitingHandCheck).toBe(0)
    expect(metrics.headline.named.plain).toMatchObject({ count: 1, total: 2 })
    expect(metrics.bookability).toEqual({
      noLink: 0,
      brandSite: 0,
      bookingPage: 1,
      notNamed: 1,
    })
  })
})

describe("computeMetrics winners", () => {
  const q = question("q", "weighted", 100)
  const competitors = {
    chains: [
      { name: "Boots", spellings: ["Boots", "Boots Opticians, Oxford St."] },
      { name: "Vision Express", spellings: ["Vision Express"] },
    ],
    themes: [{ name: "Opening hours", reasons: ["open late"] }],
    mergeModel: "claude-sonnet-5-5",
    promptVersion: "merger-v1",
    usage: usage(0),
  }
  const metrics = computeMetrics(
    input(
      [q],
      [
        answer(q, "chatgpt", 1, {
          businesses: ["Boots Opticians, Oxford St.", "Boots", "Specsavers"],
          pick: "Boots Opticians Oxford St",
          reasons: ["open late"],
          domains: ["boots.com"],
        }),
        answer(q, "chatgpt", 2, {
          businesses: ["Boots", "Vision Express", "Leightons"],
          pick: "boots",
          reasons: ["cheap", "open late"],
          domains: ["boots.com", "nhs.uk"],
        }),
        answer(q, "gemini", 1, { pick: "Vision Express" }),
        answer(q, "gemini", 2, { pick: "None." }),
        answer(q, "chatgpt", 3, {
          named: true,
          pick: "Specsavers",
          pickIsBrand: true,
          domains: ["specsavers.co.uk", "nhs.uk"],
        }),
      ],
      { competitors, runsPerQuestion: 3 },
    ),
  )

  it("merges picks at chain level, most wins first", () => {
    expect(metrics.whoWonInstead).toEqual([
      {
        name: "Boots",
        count: 2,
        reasons: ["open late", "cheap"],
        domains: ["boots.com", "nhs.uk"],
      },
      { name: "Vision Express", count: 1, reasons: [], domains: [] },
    ])
  })

  it("counts other businesses named in turn 1 once per answer, at chain level, without the brand", () => {
    expect(metrics.namedInstead).toEqual([
      { name: "Boots", count: 2 },
      { name: "Leightons", count: 1 },
      { name: "Vision Express", count: 1 },
    ])
  })

  it("counts third-party sites cited in answers the brand lost, without own sites", () => {
    // boots.com is Boots' own site; the brand's pick (run 3) is not a loss.
    expect(metrics.trustedSites).toEqual([{ domain: "nhs.uk", count: 1 }])
  })

  it("groups the reasons for lost answers into themes, each counted once per answer", () => {
    expect(metrics.reasonThemes).toEqual([
      {
        name: "Opening hours",
        count: 2,
        reasons: ["open late"],
        winners: [{ name: "Boots", count: 2 }],
      },
      {
        name: "cheap",
        count: 1,
        reasons: ["cheap"],
        winners: [{ name: "Boots", count: 1 }],
      },
    ])
  })

  it("builds the baseline line, a pick of none winning for nobody", () => {
    expect(metrics.baseline).toEqual({
      picked: 1,
      total: 5,
      winners: [
        { name: "Boots", count: 2 },
        { name: "Vision Express", count: 1 },
      ],
    })
    expect(metrics.headline.picked.plain).toMatchObject({
      count: 1,
      total: 5,
    })
  })
})

describe("computeMetrics per question stability", () => {
  const always = question("always", "weighted", 100)
  const never = question("never", "counted", 10)
  const metrics = computeMetrics(
    input(
      [always, never],
      [
        answer(always, "chatgpt", 1, { named: true }),
        answer(always, "chatgpt", 2, { named: true }),
        answer(always, "chatgpt", 3, { named: true }),
        answer(always, "gemini", 1, { named: true }),
        answer(always, "gemini", 2),
        answer(always, "gemini", 3),
        answer(never, "chatgpt", 1),
        answer(never, "chatgpt", 2),
        answer(never, "chatgpt", 3),
      ],
      { runsPerQuestion: 3 },
    ),
  )

  it("marks always, unstable, never, and null when no run counted", () => {
    expect(metrics.perQuestion).toEqual([
      {
        questionId: "always",
        role: "weighted",
        engines: [
          {
            engine: "chatgpt",
            named: { count: 3, total: 3, share: 1 },
            stability: "always",
          },
          {
            engine: "gemini",
            named: { count: 1, total: 3, share: 1 / 3 },
            stability: "unstable",
          },
        ],
      },
      {
        questionId: "never",
        role: "counted",
        engines: [
          {
            engine: "chatgpt",
            named: { count: 0, total: 3, share: 0 },
            stability: "never",
          },
          {
            engine: "gemini",
            named: { count: 0, total: 0, share: null },
            stability: null,
          },
        ],
      },
    ])
  })
})

describe("computeMetrics demand at risk and must-win misses", () => {
  const free = question("free", "weighted", 2400, true)
  const book = question("book", "weighted", 930)
  const unasked = question("unasked", "weighted", 140)
  const today = question("today", "counted", 30)
  const answers = [
    answer(free, "chatgpt", 1, { named: true }),
    answer(free, "gemini", 1),
    answer(book, "chatgpt", 1),
    answer(book, "gemini", 1),
    answer(today, "chatgpt", 1),
    answer(today, "gemini", 1),
  ]
  const questions = [free, book, unasked, today]
  const metrics = computeMetrics(
    input(questions, answers, {
      groups: [group("free", 2), group("book", null), group("unasked", 1)],
    }),
  )

  it("keeps every weighted question, and an unknown CPC makes GBP unknown", () => {
    expect(metrics.demandAtRisk).toEqual({
      perQuestion: [
        {
          questionId: "free",
          volume: 2400,
          leftOut: { count: 1, total: 2, share: 0.5 },
          searchesAtRisk: 1200,
          cpcGbp: 2,
          gbpAtRisk: 2400,
        },
        {
          questionId: "book",
          volume: 930,
          leftOut: { count: 2, total: 2, share: 1 },
          searchesAtRisk: 930,
          cpcGbp: null,
          gbpAtRisk: null,
        },
        {
          questionId: "unasked",
          volume: 140,
          leftOut: { count: 0, total: 0, share: null },
          searchesAtRisk: null,
          cpcGbp: 1,
          gbpAtRisk: null,
        },
      ],
      total: { searchesAtRisk: 2130, gbpAtRisk: null, questionsWithoutCpc: 1 },
    })
  })

  it("totals GBP when every question at risk has a CPC", () => {
    const withCpc = computeMetrics(
      input(questions, answers, {
        groups: [group("free", 2), group("book", 3), group("unasked", 1)],
      }),
    )
    // 1200 x £2 + 930 x £3
    expect(withCpc.demandAtRisk.total).toEqual({
      searchesAtRisk: 2130,
      gbpAtRisk: 5190,
      questionsWithoutCpc: 0,
    })
  })

  it("lists every must-win answer that left the brand out", () => {
    expect(metrics.mustWinMisses).toEqual([answerId("free", "gemini", 1)])
  })

  it("counts each must-win question's answers that left the brand out, by model", () => {
    expect(metrics.mustWinByEngine).toEqual([
      {
        questionId: "free",
        engine: "chatgpt",
        leftOut: { count: 0, total: 1, share: 0 },
      },
      {
        questionId: "free",
        engine: "gemini",
        leftOut: { count: 1, total: 1, share: 1 },
      },
    ])
  })
})

describe("computeMetrics checks and cost", () => {
  const q = question("q", "weighted", 100)
  const answers = [
    answer(q, "chatgpt", 1, { named: true, costUsd: 0.25, attempts: 2 }),
    answer(q, "chatgpt", 2, { named: false, aiNamed: true, costUsd: 0.5 }),
    answer(q, "gemini", 1, { labelFailed: true, costUsd: 0.25 }),
  ]
  const failures: FailedTurnFile[] = [
    {
      answerId: answerId("q", "gemini", 2),
      turn: 1,
      ukDateTime: "2026-12-09T10:00:00+00:00",
      attempts: 3,
      error: "timeout",
    },
  ]
  const evalResult: EvalResult = {
    brandNamed: { count: 19, total: 20, share: 0.95 },
    pick: { count: 18, total: 20, share: 0.9 },
    bookability: { count: 20, total: 20, share: 1 },
    labellerModel: "claude-sonnet-5-5",
    promptVersion: "v1",
    ranAt: "2026-12-09T12:00:00+00:00",
    usage: usage(0.1),
  }
  const metrics = computeMetrics(
    input([q], answers, {
      runsPerQuestion: 2,
      failures,
      evalResult,
      competitors: {
        chains: [],
        themes: [],
        mergeModel: "m",
        promptVersion: "merger-v1",
        usage: usage(0.05),
      },
      otherHelperUsage: [usage(0.1), usage(0.2), usage(0.3)],
    }),
  )

  it("measures label agreement over successful labels", () => {
    expect(metrics.labelAgreement).toEqual({ count: 1, total: 2, share: 0.5 })
  })

  it("carries the eval score, or null without an eval", () => {
    expect(metrics.evalScore).toEqual({
      brandNamed: evalResult.brandNamed,
      pick: evalResult.pick,
      bookability: evalResult.bookability,
    })
    expect(computeMetrics(input([q], answers)).evalScore).toBeNull()
  })

  it("totals tested and helper cost, every attempt counted as a call", () => {
    // Each answer has two raw turns; the first has 2 attempts per turn.
    expect(metrics.cost.testedUsd).toBeCloseTo(2)
    // 3 labels x 0.01, merge 0.05, eval 0.1, drafting and plan 0.6
    expect(metrics.cost.helperUsd).toBeCloseTo(0.78)
    // 3 labels, 1 merge, 20 eval answers, 3 other calls
    expect(metrics.cost.calls).toEqual({
      tested: 4 + 2 + 2 + 3,
      helper: 3 + 1 + 20 + 3,
    })
  })

  it("splits tested calls and cost by model, failed turns included", () => {
    const [chatgpt, gemini] = metrics.cost.byEngine
    expect(chatgpt).toMatchObject({ engine: "chatgpt", calls: 4 + 2 })
    expect(chatgpt?.usd).toBeCloseTo(1.5)
    expect(gemini).toMatchObject({ engine: "gemini", calls: 2 + 3 })
    expect(gemini?.usd).toBeCloseTo(0.5)
  })
})
