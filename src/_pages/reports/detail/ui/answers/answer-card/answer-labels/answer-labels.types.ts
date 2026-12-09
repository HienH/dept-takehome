import type { ReportAnswer } from "@/entities/report"
import type { AuditNames } from "@/shared/domain"

export interface AnswerLabelsProps {
  brand: AuditNames["brand"]
  answer: ReportAnswer
}
