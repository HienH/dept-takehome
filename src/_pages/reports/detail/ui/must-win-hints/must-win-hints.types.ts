import type { ReportAnswer } from "@/entities/report"
import type { AuditNames } from "@/shared/domain"

export interface MustWinHintsProps {
  brand: AuditNames["brand"]
  answers: ReportAnswer[]
  /** The page the answers are on: the questions tab. */
  answersPage: string
}
