import "server-only"
import {
  AppCheckFileSchema,
  CompetitorsFileSchema,
  HandChecksFileSchema,
  KeywordsFileSchema,
  MetricsFileSchema,
  PlanFileSchema,
  QuestionsFileSchema,
  RunManifestSchema,
  RunSettingsFileSchema,
} from "@/shared/domain"
import type { RunRef } from "@/shared/domain"
import {
  listFailures,
  listLabels,
  listRawTurns,
} from "@/shared/store/audit-store"
import { readJson, readJsonOr } from "@/shared/store/json-file"
import { runPaths } from "@/shared/store/paths"
import { buildReportAnswers } from "../model/report-answers"
import type { ReportData } from "../model/report-data"

/**
 * One run folder, assembled into everything the report shows. Reads only the
 * run folder, never config, so an old report shows what its own run saved.
 * A missing or invalid required file throws an error naming the file.
 */
export function loadReport(ref: RunRef): ReportData {
  const paths = runPaths(ref)
  const settings = readJson(paths.runSettings, RunSettingsFileSchema)
  const questions = readJson(paths.runQuestions, QuestionsFileSchema)

  return {
    ref,
    audit: settings.audit,
    sample: settings.sample,
    manifest: readJson(paths.report, RunManifestSchema),
    metrics: readJson(paths.metrics, MetricsFileSchema),
    competitors: readJson(paths.competitors, CompetitorsFileSchema),
    plan: readJsonOr(paths.plan, PlanFileSchema, null),
    appCheck: readJsonOr(paths.appCheck, AppCheckFileSchema, null),
    questions,
    keywords: readJson(paths.runKeywords, KeywordsFileSchema),
    answers: buildReportAnswers({
      questions: questions.questions,
      runsPerQuestion: settings.runsPerQuestion,
      raws: listRawTurns(ref),
      failures: listFailures(ref),
      labels: listLabels(ref),
      handChecks: readJsonOr(paths.handChecks, HandChecksFileSchema, []),
    }),
  }
}
