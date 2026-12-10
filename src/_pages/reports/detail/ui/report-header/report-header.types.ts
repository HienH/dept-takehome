import type { ReportData } from "@/entities/report"

export interface ReportHeaderProps {
  report: ReportData
  /** Which of the report's tabs this page is. */
  current: "audit" | "actions" | "questions" | "limits" | "scan"
}
