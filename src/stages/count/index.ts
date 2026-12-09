import { run } from "../../shared/config"
import {
  CompetitorsFileSchema,
  computeMetrics,
  EvalResultSchema,
  HandChecksFileSchema,
  KeywordsFileSchema,
  MetricsFileSchema,
  PlanFileSchema,
  QuestionsFileSchema,
  RunManifestSchema,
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
import { cityPaths, runPaths } from "../../shared/store/paths"
import { buildManifest } from "./manifest"

/**
 * COUNT: turns every saved file of the run into `metrics.json` and
 * `report.json`. No AI; pure apart from reading and writing files.
 */
export function runCountStage({ ref }: { ref: RunRef }): {
  metrics: MetricsFile
  manifest: RunManifest
} {
  const paths = runPaths(ref)
  const keywords = readJson(cityPaths(ref).keywords, KeywordsFileSchema)
  const questionsFile = readJson(paths.runQuestions, QuestionsFileSchema)
  const raws = listRawTurns(ref)
  const failures = listFailures(ref)
  const plan = readJsonOr(paths.plan, PlanFileSchema, null)

  const metrics = computeMetrics({
    questions: questionsFile.questions,
    runsPerQuestion: run.runsPerQuestion,
    labels: listLabels(ref),
    raws,
    failures,
    handChecks: readJsonOr(paths.handChecks, HandChecksFileSchema, []),
    competitors: readJson(paths.competitors, CompetitorsFileSchema),
    groups: keywords.groups,
    evalResult: readJsonOr(paths.eval, EvalResultSchema, null),
    otherHelperUsage: [questionsFile.draftUsage, plan?.usage].filter(
      (usage): usage is TurnUsage => usage != null,
    ),
  })
  const manifest = buildManifest({
    ref,
    raws,
    questionCount: questionsFile.questions.length,
    keywords,
    metrics,
  })

  writeJson(paths.metrics, MetricsFileSchema, metrics)
  writeJson(paths.report, RunManifestSchema, manifest)
  return { metrics, manifest }
}
