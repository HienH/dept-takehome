import type { ReportAnswer } from "@/entities/report"
import type { MetricsFile } from "@/shared/domain"

export interface LabelQualityProps {
  labelAgreement: MetricsFile["labelAgreement"]
  evalScore: MetricsFile["evalScore"]
  answers: ReportAnswer[]
}
