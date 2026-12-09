import "server-only"
import type { RunRef } from "@/shared/domain"
import type { ReportData, ReportSummary } from "../model/report-data"

/** Every saved run folder under data/audits, newest first. */
export function listReports(): ReportSummary[] {
  return []
}

/** One run folder, assembled into everything the report shows. */
export function loadReport(ref: RunRef): ReportData {
  throw new Error(
    `Cannot load ${ref.auditSlug}/${ref.city}/${ref.date}: the report loader is not built yet.`,
  )
}
