import type { ReportAnswer } from "@/entities/report"
import type { AuditNames, MetricsFile, Question } from "@/shared/domain"

export interface HeadlineProps {
  audit: AuditNames
  headline: MetricsFile["headline"]
  perEngine: MetricsFile["perEngine"]
  questions: Question[]
  /** One dot per answer. */
  answers: ReportAnswer[]
}
