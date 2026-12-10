import "server-only"
import { existsSync } from "node:fs"
import { RunSettingsFileSchema } from "@/shared/domain"
import { readJson } from "@/shared/store/json-file"
import { runPaths } from "@/shared/store/paths"
import { listRunRefs } from "@/shared/store/runs"
import type { ReportSummary } from "../model/report-data"

/**
 * Every run folder under data/audits/<audit>/<city>/<date>/ that has a
 * report.json, newest first. Runs the count stage has not reached are skipped.
 */
export function listReports(): ReportSummary[] {
  return listRunRefs()
    .filter((ref) => existsSync(runPaths(ref).report))
    .map((ref) => {
      const settings = readJson(
        runPaths(ref).runSettings,
        RunSettingsFileSchema,
      )
      return {
        ref,
        audit: settings.audit,
        sample: settings.sample,
        questionSet: settings.questionSet ?? null,
      }
    })
    .sort(newestFirst)
}

/** Newest date first; same-day runs by audit, then city, so the order is stable. */
function newestFirst(a: ReportSummary, b: ReportSummary): number {
  return (
    b.ref.date.localeCompare(a.ref.date) ||
    a.ref.auditSlug.localeCompare(b.ref.auditSlug) ||
    a.ref.city.localeCompare(b.ref.city)
  )
}
