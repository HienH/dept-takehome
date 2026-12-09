import type { ReportAnswer } from "@/entities/report"
import type { AuditNames, MetricsFile, Question } from "@/shared/domain"

export interface HeadlineProps {
  audit: AuditNames
  headline: MetricsFile["headline"]
  perEngine: MetricsFile["perEngine"]
  excluded: MetricsFile["excluded"]
  /** Names the question that carries the most weight. */
  questions: Question[]
  /** Every answer's result, scored or excluded: one dot each. */
  runs: ReportAnswer["result"][]
}
