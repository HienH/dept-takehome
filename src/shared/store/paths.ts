import { join } from "node:path"
import { paths } from "../config"
import type { CityRef, CitySetRef, RunRef } from "../domain"

/** data/audits/<brand>-<service>/sets/: <id>.json, raw/<id>.ideas.json, raw/<id>.failure.json */
export interface SetPaths {
  setsDir: string
  setFile: (id: string) => string
  /** The keyword ideas reply as received, saved before it is mapped. */
  ideasRaw: (id: string) => string
  /** Written when grouping those suggestions fails; a rerun reuses them from here. */
  suggestFailure: (id: string) => string
}

/**
 * data/audits/<brand>-<service>/<city>/: city.json, and from before step 4
 * keywords.json, keywords.raw.json, questions.json
 */
export interface CityPaths {
  cityDir: string
  /** The city's settings, written when the city is added. */
  citySettings: string
  keywords: string
  /** The keyword source's reply as received, saved before it is mapped. */
  keywordsRaw: string
  questions: string
}

/** <city folder>/sets/<set id>/: the city's volumes and questions for one set. */
export interface CitySetPaths {
  keywords: string
  /** The keyword source's reply as received, saved before it is mapped. */
  keywordsRaw: string
  questions: string
}

/**
 * <city folder>/<date>/
 *   questions.json, keywords.json, run-settings.json (frozen at run start),
 *   progress.json, run.log (the detached run script's output),
 *   run.lock (held while the run script runs)
 *   city/  raw/  labels/  metrics.json
 *   failures/, competitors.json, app-check.json, plan.json, plan-failure.json,
 *   report.json, hand-checks.json, answer-key.json, eval.json
 */
export interface RunPaths {
  runDir: string
  runQuestions: string
  runKeywords: string
  runSettings: string
  /** Written by the run script after each stage. */
  progress: string
  /** The detached run script's stdout and stderr, appended. */
  runLog: string
  /** The run script's process id, created exclusively, so only one start runs at a time. */
  runLock: string
  rawDir: string
  labelsDir: string
  failuresDir: string
  metrics: string
  competitors: string
  appCheck: string
  plan: string
  planFailure: string
  report: string
  handChecks: string
  answerKey: string
  eval: string
}

/** data/audits/<brand>-<service>/ */
export function auditDir(auditSlug: string): string {
  return join(paths.auditsDir, auditSlug)
}

export function setPaths(auditSlug: string): SetPaths {
  const setsDir = join(auditDir(auditSlug), "sets")
  return {
    setsDir,
    setFile: (id) => join(setsDir, `${id}.json`),
    ideasRaw: (id) => join(setsDir, "raw", `${id}.ideas.json`),
    suggestFailure: (id) => join(setsDir, "raw", `${id}.failure.json`),
  }
}

export function cityPaths(ref: CityRef): CityPaths {
  const cityDir = join(auditDir(ref.auditSlug), ref.city)
  return {
    cityDir,
    citySettings: join(cityDir, "city.json"),
    keywords: join(cityDir, "keywords.json"),
    keywordsRaw: join(cityDir, "keywords.raw.json"),
    questions: join(cityDir, "questions.json"),
  }
}

export function citySetPaths(ref: CitySetRef): CitySetPaths {
  const dir = join(cityPaths(ref).cityDir, "sets", ref.setId)
  return {
    keywords: join(dir, "keywords.json"),
    keywordsRaw: join(dir, "keywords.raw.json"),
    questions: join(dir, "questions.json"),
  }
}

export function runPaths(ref: RunRef): RunPaths {
  const runDir = join(cityPaths(ref).cityDir, ref.date)
  // City-wide results; a neighbourhoods folder can sit beside it later.
  const resultsDir = join(runDir, "city")
  return {
    runDir,
    runQuestions: join(runDir, "questions.json"),
    runKeywords: join(runDir, "keywords.json"),
    runSettings: join(runDir, "run-settings.json"),
    progress: join(runDir, "progress.json"),
    runLog: join(runDir, "run.log"),
    runLock: join(runDir, "run.lock"),
    rawDir: join(resultsDir, "raw"),
    labelsDir: join(resultsDir, "labels"),
    metrics: join(resultsDir, "metrics.json"),
    failuresDir: join(runDir, "failures"),
    competitors: join(runDir, "competitors.json"),
    appCheck: join(runDir, "app-check.json"),
    plan: join(runDir, "plan.json"),
    planFailure: join(runDir, "plan-failure.json"),
    report: join(runDir, "report.json"),
    handChecks: join(runDir, "hand-checks.json"),
    answerKey: join(runDir, "answer-key.json"),
    eval: join(runDir, "eval.json"),
  }
}
