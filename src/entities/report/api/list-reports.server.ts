import "server-only"
import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { paths } from "@/shared/config"
import { RunRefSchema, RunSettingsFileSchema } from "@/shared/domain"
import type { RunRef } from "@/shared/domain"
import { readJson } from "@/shared/store/json-file"
import { runPaths } from "@/shared/store/paths"
import type { ReportSummary } from "../model/report-data"

/**
 * Every run folder under data/audits/<audit>/<city>/<date>/ that has a
 * report.json, newest first. Runs the count stage has not reached are skipped.
 */
export function listReports(): ReportSummary[] {
  return findRunRefs()
    .filter((ref) => existsSync(runPaths(ref).report))
    .map((ref) => {
      const settings = readJson(
        runPaths(ref).runSettings,
        RunSettingsFileSchema,
      )
      return { ref, audit: settings.audit, sample: settings.sample }
    })
    .sort(newestFirst)
}

function findRunRefs(): RunRef[] {
  return subfolders(paths.auditsDir).flatMap((auditSlug) =>
    subfolders(join(paths.auditsDir, auditSlug)).flatMap((city) =>
      subfolders(join(paths.auditsDir, auditSlug, city))
        .filter((date) => !date.startsWith("."))
        .map((date) => parseRunRef({ auditSlug, city, date })),
    ),
  )
}

/** Only run folders sit beside a city's keywords and questions. */
function parseRunRef(ref: RunRef): RunRef {
  const result = RunRefSchema.safeParse(ref)
  if (!result.success) {
    const folder = join(paths.auditsDir, ref.auditSlug, ref.city, ref.date)
    throw new Error(`${folder} is not a run folder: its name is not a date`)
  }
  return result.data
}

function subfolders(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
}

/** Newest date first; same-day runs by audit, then city, so the order is stable. */
function newestFirst(a: ReportSummary, b: ReportSummary): number {
  return (
    b.ref.date.localeCompare(a.ref.date) ||
    a.ref.auditSlug.localeCompare(b.ref.auditSlug) ||
    a.ref.city.localeCompare(b.ref.city)
  )
}
