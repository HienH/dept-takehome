import type { AuditRef } from "../domain"

/**
 * data/audits/<brand>-<service>/<city>/
 *   keywords.json, questions.json
 *   <date>/
 *     questions.json (the approved copy)
 *     city/  raw/  labels/  metrics.json
 *     failures/, competitors.json, app-check.json, plan.json, report.json,
 *     hand-checks.json, answer-key.json, eval.json
 */
export interface AuditPaths {
  cityDir: string
  keywords: string
  questions: string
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

export function auditPaths(_ref: AuditRef): AuditPaths {
  throw new Error("not implemented")
}
