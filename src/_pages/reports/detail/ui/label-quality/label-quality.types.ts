import type { ReportAnswer } from "@/entities/report"
import type { AuditNames, MetricsFile } from "@/shared/domain"

export interface LabelQualityProps {
  brand: AuditNames["brand"]
  labelAgreement: MetricsFile["labelAgreement"]
  evalScore: MetricsFile["evalScore"]
  answers: ReportAnswer[]
  /** The page the answers are on: the questions tab. */
  answersPage: string
}
