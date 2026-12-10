import type { ReportData } from "@/entities/report"

export interface ReportHeaderProps {
  report: ReportData
  /** Which of the report's two tabs this page is. */
  current: "report" | "scan"
}
