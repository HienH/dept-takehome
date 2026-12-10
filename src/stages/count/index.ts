import {
  CompetitorsFileSchema,
  computeMetrics,
  EvalResultSchema,
  HandChecksFileSchema,
  KeywordsFileSchema,
  MetricsFileSchema,
  PlanFailureFileSchema,
  PlanFileSchema,
  QuestionsFileSchema,
  RunManifestSchema,
  RunSettingsFileSchema,
} from "../../shared/domain"
import type {
  MetricsFile,
  RunManifest,
  RunRef,
  TurnUsage,
} from "../../shared/domain"
import {
  listFailures,
  listLabels,
  listRawTurns,
} from "../../shared/store/audit-store"
import { readJson, readJsonOr, writeJson } from "../../shared/store/json-file"
import { runPaths } from "../../shared/store/paths"
import { buildManifest } from "./manifest"

/**
 * COUNT: turns the saved files of one run folder into `metrics.json` and
 * `report.json`. Reads only the run folder, never config or the city level,
 * so a rebuild always counts what the run started with. No AI; pure apart
 * from reading and writing files.
 */
export function runCountStage({ ref }: { ref: RunRef }): {
  metrics: MetricsFile
  manifest: RunManifest
} {
  const paths = runPaths(ref)
  const settings = readJson(paths.runSettings, RunSettingsFileSchema)
  const keywords = readJson(paths.runKeywords, KeywordsFileSchema)
  const questionsFile = readJson(paths.runQuestions, QuestionsFileSchema)
  const raws = listRawTurns(ref)
  const failures = listFailures(ref)
  const labels = listLabels(ref)
  const plan = readJsonOr(paths.plan, PlanFileSchema, null)
  const planFailure = readJsonOr(paths.planFailure, PlanFailureFileSchema, null)

  const metrics = computeMetrics({
    questions: questionsFile.questions,
    runsPerQuestion: settings.runsPerQuestion,
    labels,
    raws,
    failures,
    handChecks: readJsonOr(paths.handChecks, HandChecksFileSchema, []),
    competitors: readJson(paths.competitors, CompetitorsFileSchema),
    brand: settings.audit.brand,
    groups: keywords.groups,
    evalResult: readJsonOr(paths.eval, EvalResultSchema, null),
    otherHelperUsage: [
      questionsFile.draftUsage,
      plan?.usage,
      planFailure?.usage,
    ].filter((usage): usage is TurnUsage => usage != null),
  })
  const manifest = buildManifest({
    ref,
    raws,
    labels,
    runsPerQuestion: settings.runsPerQuestion,
    questionCount: questionsFile.questions.length,
    keywords,
    metrics,
  })

  writeJson(paths.metrics, MetricsFileSchema, metrics)
  writeJson(paths.report, RunManifestSchema, manifest)
  return { metrics, manifest }
}
