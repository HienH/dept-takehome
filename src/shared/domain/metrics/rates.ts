import type { Rate, Stability, WeightedRate } from "../metrics"
import { byQuestion } from "./runs"
import type { ScoredRun } from "./runs"

type Hit = (run: ScoredRun) => boolean

export function rate(count: number, total: number): Rate {
  return { count, total, share: total === 0 ? null : count / total }
}

export function countRate(runs: ScoredRun[], hit: Hit): Rate {
  return rate(runs.filter(hit).length, runs.length)
}

/**
 * SPEC decision 3: sum(volume x rate) / sum(volume), weighted questions only,
 * each question's rate pooled over its scored runs. A question with no scored
 * runs has no rate, so its volume is left out too.
 */
export function weightedRate(runs: ScoredRun[], hit: Hit): WeightedRate {
  let totalVolume = 0
  let weightedHits = 0
  let largest: { questionId: string; volume: number } | null = null

  const weighted = byQuestion(runs).filter(
    ({ question }) => question.role === "weighted",
  )
  for (const { question, runs: questionRuns } of weighted) {
    const volume = question.volume ?? 0
    totalVolume += volume
    weightedHits += volume * (countRate(questionRuns, hit).share ?? 0)
    if (!largest || volume > largest.volume) {
      largest = { questionId: question.id, volume }
    }
  }

  if (!largest || totalVolume === 0) {
    return {
      share: null,
      totalVolume,
      largestQuestionId: null,
      largestWeightShare: null,
    }
  }
  return {
    share: weightedHits / totalVolume,
    totalVolume,
    largestQuestionId: largest.questionId,
    largestWeightShare: largest.volume / totalVolume,
  }
}

export function plainAndWeighted(runs: ScoredRun[], hit: Hit) {
  return { plain: countRate(runs, hit), weighted: weightedRate(runs, hit) }
}

/** Named in every run, some runs or none; null when no run counted. */
export function stability(named: Rate): Stability | null {
  if (named.total === 0) return null
  if (named.count === named.total) return "always"
  return named.count === 0 ? "never" : "unstable"
}

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}
