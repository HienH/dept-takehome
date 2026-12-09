import { join } from "node:path"
import { paths } from "../config"
import type { CityRef, RunRef } from "../domain"

/** data/audits/<brand>-<service>/<city>/: keywords.json, keywords.raw.json, questions.json */
export interface CityPaths {
  cityDir: string
  keywords: string
  /** The keyword source's reply as received, saved before it is mapped. */
  keywordsRaw: string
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

export function cityPaths(ref: CityRef): CityPaths {
  const cityDir = join(paths.auditsDir, ref.auditSlug, ref.city)
  return {
    cityDir,
    keywords: join(cityDir, "keywords.json"),
    keywordsRaw: join(cityDir, "keywords.raw.json"),
    questions: join(cityDir, "questions.json"),
  }
}

export function runPaths(ref: RunRef): RunPaths {
  const runDir = join(cityPaths(ref).cityDir, ref.date)
  // City-wide results; a neighbourhoods folder can sit beside it later.
  const resultsDir = join(runDir, "city")
  return {
    runDir,
    runQuestions: join(runDir, "questions.json"),
    rawDir: join(resultsDir, "raw"),
    labelsDir: join(resultsDir, "labels"),
    metrics: join(resultsDir, "metrics.json"),
    failuresDir: join(runDir, "failures"),
    competitors: join(runDir, "competitors.json"),
    appCheck: join(runDir, "app-check.json"),
    plan: join(runDir, "plan.json"),
    report: join(runDir, "report.json"),
    handChecks: join(runDir, "hand-checks.json"),
    answerKey: join(runDir, "answer-key.json"),
    eval: join(runDir, "eval.json"),
  }
}
