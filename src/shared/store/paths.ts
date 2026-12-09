import type { CityRef, RunRef } from "../domain"

/** data/audits/<brand>-<service>/<city>/: keywords.json, questions.json */
export interface CityPaths {
  cityDir: string
  keywords: string
  questions: string
}

/**
 * <city folder>/<date>/
 *   questions.json (the approved copy)
 *   city/  raw/  labels/  metrics.json
 *   failures/, competitors.json, app-check.json, plan.json, report.json,
 *   hand-checks.json, answer-key.json, eval.json
 */
export interface RunPaths {
  runDir: string
  runQuestions: string
  rawDir: string
  labelsDir: string
  failuresDir: string
  metrics: string
  competitors: string
  appCheck: string
  plan: string
  report: string
  handChecks: string
  answerKey: string
  eval: string
}

export function cityPaths(_ref: CityRef): CityPaths {
  throw new Error("not implemented")
}

export function runPaths(_ref: RunRef): RunPaths {
  throw new Error("not implemented")
}
