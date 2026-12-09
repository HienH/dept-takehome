import type { ReportAnswer } from "@/entities/report"
import type { AuditNames } from "@/shared/domain"

export interface AnswersProps {
  brand: AuditNames["brand"]
  answers: ReportAnswer[]
}
