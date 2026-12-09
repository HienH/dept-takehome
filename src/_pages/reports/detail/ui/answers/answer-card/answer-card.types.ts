import type { ReportAnswer } from "@/entities/report"
import type { AuditNames } from "@/shared/domain"

export interface AnswerCardProps {
  brand: AuditNames["brand"]
  answer: ReportAnswer
}
