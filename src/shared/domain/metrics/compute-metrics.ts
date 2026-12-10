import { EngineIdSchema } from "../answers"
import type { FailedTurnFile, RawTurnFile, TurnUsage } from "../answers"
import type { CompetitorsFile } from "../competitors"
import type { EvalResult } from "../eval"
import type { KeywordGroupResult } from "../keywords"
import type { HandChecksFile, LabelFile } from "../labels"
import type { MetricsFile } from "../metrics"
import type { Question } from "../questions"
import { costTotals } from "./cost"
import { demandAtRisk, widerDemand } from "./demand"
import { countRate, plainAndWeighted, rate, stability } from "./rates"
import { countExclusions, scoreRuns } from "./runs"
import type { RunResult, ScoredRun } from "./runs"
import {
  namedInstead,
  reasonThemes,
  trustedSites,
  whoWonInstead,
} from "./winners"

export interface ComputeMetricsInput {
  questions: Question[]
  runsPerQuestion: number
  labels: LabelFile[]
  raws: RawTurnFile[]
  failures: FailedTurnFile[]
  handChecks: HandChecksFile
  competitors: CompetitorsFile
  /** The brand's display name, to keep it out of the other businesses named. */
  brand: string
  groups: KeywordGroupResult[]
  evalResult: EvalResult | null
  /**
   * Helper usage not saved in another input, one entry per call: question
   * drafting and the plan. Label, merge and eval usage come from their files.
   */
  otherHelperUsage: TurnUsage[]
}

const isNamed = (run: ScoredRun) => run.named
const isPicked = (run: ScoredRun) => run.pickIsBrand

/** Every number in SPEC "Numbers". Pure: no I/O, no clock, no AI. */
export function computeMetrics(input: ComputeMetricsInput): MetricsFile {
  const runs = scoreRuns(input)
  const scored = runs.filter((run): run is ScoredRun => run.kind === "scored")
  const headlineRuns = scored.filter((run) => run.question.role !== "separate")

  const headline = {
    named: plainAndWeighted(headlineRuns, isNamed),
    picked: plainAndWeighted(headlineRuns, isPicked),
  }
  const winners = whoWonInstead(headlineRuns, input.competitors.chains)

  return {
    headline,
    perEngine: EngineIdSchema.options.map((engine) => {
      const engineRuns = headlineRuns.filter((run) => run.engine === engine)
      return {
        engine,
        named: plainAndWeighted(engineRuns, isNamed),
        picked: plainAndWeighted(engineRuns, isPicked),
      }
    }),
    perQuestion: perQuestion(input.questions, scored),
    baseline: {
      picked: headline.picked.plain.count,
      total: headline.picked.plain.total,
      winners: winners.map(({ name, count }) => ({ name, count })),
    },
    namedInstead: namedInstead(
      headlineRuns,
      input.competitors.chains,
      input.brand,
    ),
    trustedSites: trustedSites(
      headlineRuns,
      input.competitors.chains,
      input.brand,
    ),
    reasonThemes: reasonThemes(headlineRuns, input.competitors),
    whoWonInstead: winners,
    bookability: bookabilityCounts(headlineRuns),
    demandAtRisk: demandAtRisk(input.questions, headlineRuns, input.groups),
    widerDemand: widerDemand(input.questions, scored, input.groups),
    mustWinMisses: scored
      .filter((run) => run.question.mustWin && !run.named)
      .map((run) => run.answerId),
    mustWinByEngine: mustWinByEngine(input.questions, scored),
    collected: collectedCounts(runs),
    excluded: countExclusions(runs),
    labelAgreement: labelAgreement(input.labels),
    evalScore: input.evalResult
      ? {
          brandNamed: input.evalResult.brandNamed,
          pick: input.evalResult.pick,
          bookability: input.evalResult.bookability,
        }
      : null,
    cost: costTotals(input),
  }
}

/** Every question, every role, named rate and stability per engine. */
function perQuestion(
  questions: Question[],
  scored: ScoredRun[],
): MetricsFile["perQuestion"] {
  return questions.map((question) => ({
    questionId: question.id,
    role: question.role,
    engines: EngineIdSchema.options.map((engine) => {
      const named = countRate(
        scored.filter(
          (run) => run.question.id === question.id && run.engine === engine,
        ),
        isNamed,
      )
      return { engine, named, stability: stability(named) }
    }),
  }))
}

function bookabilityCounts(runs: ScoredRun[]): MetricsFile["bookability"] {
  const count = (level: ScoredRun["bookability"]) =>
    runs.filter((run) => run.bookability === level).length
  return {
    noLink: count(0),
    brandSite: count(1),
    bookingPage: count(2),
    notNamed: count("n/a"),
  }
}

function collectedCounts(runs: RunResult[]): MetricsFile["collected"] {
  const missing = runs.filter(
    (run) =>
      run.kind === "excluded" &&
      (run.reason === "failed" || run.reason === "notCollected"),
  ).length
  return { expectedRuns: runs.length, collectedRuns: runs.length - missing }
}

/** Code and Claude agree on "brand named", over every successful label. */
function labelAgreement(labels: LabelFile[]): MetricsFile["labelAgreement"] {
  const turn1Labels = labels.flatMap((label) =>
    label.result.ok ? [label.result.turn1] : [],
  )
  const agreed = turn1Labels.filter(
    (turn1) => turn1.brandNamedCode === turn1.brandNamedAi,
  ).length
  return rate(agreed, turn1Labels.length)
}

/** For each must-win question and model: of its counted answers, how many left the brand out. */
function mustWinByEngine(
  questions: Question[],
  scored: ScoredRun[],
): MetricsFile["mustWinByEngine"] {
  return questions
    .filter((question) => question.mustWin)
    .flatMap((question) =>
      EngineIdSchema.options.map((engine) => {
        const runs = scored.filter(
          (run) => run.question.id === question.id && run.engine === engine,
        )
        return {
          questionId: question.id,
          engine,
          leftOut: rate(runs.filter((run) => !run.named).length, runs.length),
        }
      }),
    )
}
