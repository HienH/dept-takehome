import type { ReportSummary } from "@/entities/report"

export interface SameSetReportsProps {
  /** The other saved reports that asked this run's question set, newest first. */
  reports: ReportSummary[]
}
