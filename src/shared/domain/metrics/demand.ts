import type { KeywordGroupResult } from "../keywords"
import type { MetricsFile } from "../metrics"
import type { Question } from "../questions"
import { countRate, sum } from "./rates"
import { byQuestion } from "./runs"
import type { ScoredRun } from "./runs"

/** Estimates: volume x left-out rate per weighted question, plus CPC in GBP. */
export function demandAtRisk(
  runs: ScoredRun[],
  groups: KeywordGroupResult[],
): MetricsFile["demandAtRisk"] {
  const perQuestion = byQuestion(runs)
    .filter(({ question }) => question.role === "weighted")
    .map(({ question, runs: questionRuns }) => {
      const volume = question.volume ?? 0
      const leftOut = countRate(questionRuns, (run) => !run.named)
      const searchesAtRisk = volume * (leftOut.share ?? 0)
      const cpcGbp =
        groups.find((group) => group.id === question.groupId)?.cpcGbp ?? null
      return {
        questionId: question.id,
        volume,
        leftOut,
        searchesAtRisk,
        cpcGbp,
        gbpAtRisk: cpcGbp === null ? null : searchesAtRisk * cpcGbp,
      }
    })

  return {
    perQuestion,
    total: {
      searchesAtRisk: sum(perQuestion.map((row) => row.searchesAtRisk)),
      gbpAtRisk: sum(perQuestion.map((row) => row.gbpAtRisk ?? 0)),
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
