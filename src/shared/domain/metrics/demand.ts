import type { KeywordGroupResult } from "../keywords"
import type { MetricsFile } from "../metrics"
import type { Question } from "../questions"
import { sum } from "./collections"
import { countRate } from "./rates"
import type { ScoredRun } from "./runs"

/**
 * Estimates: volume x left-out rate per weighted question, plus CPC in GBP.
 * Every weighted question keeps a row, even when no run of it counted.
 */
export function demandAtRisk(
  questions: Question[],
  runs: ScoredRun[],
  groups: KeywordGroupResult[],
): MetricsFile["demandAtRisk"] {
  const perQuestion = questions
    .filter((question) => question.role === "weighted")
    .map((question) => {
      const volume = question.volume ?? 0
      const leftOut = countRate(
        runs.filter((run) => run.question.id === question.id),
        (run) => !run.named,
      )
      const searchesAtRisk =
        leftOut.share === null ? null : volume * leftOut.share
      const cpcGbp =
        groups.find((group) => group.id === question.groupId)?.cpcGbp ?? null
      return {
        questionId: question.id,
        volume,
        leftOut,
        searchesAtRisk,
        cpcGbp,
        gbpAtRisk:
          searchesAtRisk === null || cpcGbp === null
            ? null
            : searchesAtRisk * cpcGbp,
      }
    })

  // A missing CPC is unknown, not £0, so it makes the GBP total unknown too.
  const gbpUnknown = perQuestion.some(
    (row) => (row.searchesAtRisk ?? 0) > 0 && row.cpcGbp === null,
  )
  return {
    perQuestion,
    total: {
      searchesAtRisk: sum(perQuestion.map((row) => row.searchesAtRisk ?? 0)),
      gbpAtRisk: gbpUnknown
        ? null
        : sum(perQuestion.map((row) => row.gbpAtRisk ?? 0)),
      questionsWithoutCpc: perQuestion.filter((row) => row.cpcGbp === null)
        .length,
    },
  }
}

/** Separate questions on their own line, listed even when no run counted. */
export function widerDemand(
  questions: Question[],
  runs: ScoredRun[],
): MetricsFile["widerDemand"] {
  return questions
    .filter((question) => question.role === "separate")
    .map((question) => {
      const questionRuns = runs.filter((run) => run.question.id === question.id)
      return {
        questionId: question.id,
        volume: question.volume,
        named: countRate(questionRuns, (run) => run.named),
        picked: countRate(questionRuns, (run) => run.pickIsBrand),
      }
    })
}
