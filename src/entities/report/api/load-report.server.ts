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
import type { ReportData, ReportSummary } from "../model/report-data"
import { listReports } from "./list-reports.server"

/**
 * One run folder, assembled into everything the report shows. Reads only the
 * run folder, never config, so an old report shows what its own run saved;
 * the other saved reports are read only to link those that asked the same
 * question set. A missing or invalid required file throws an error naming
 * the file.
 */
export function loadReport(ref: RunRef): ReportData {
  const paths = runPaths(ref)
  const settings = readJson(paths.runSettings, RunSettingsFileSchema)
  const questions = readJson(paths.runQuestions, QuestionsFileSchema)
  const questionSet = settings.questionSet ?? null

  return {
    ref,
    audit: settings.audit,
    sample: settings.sample,
    questionSet,
    sameSetReports: questionSet ? sameSetReports(ref, questionSet.id) : [],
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

/**
 * The other saved reports that asked this set, newest first. A set id is
 * unique only inside one audit, so the audit must match too.
 */
function sameSetReports(ref: RunRef, setId: string): ReportSummary[] {
  return listReports().filter(
    (report) =>
      report.ref.auditSlug === ref.auditSlug &&
      report.questionSet?.id === setId &&
      !(report.ref.city === ref.city && report.ref.date === ref.date),
  )
}
