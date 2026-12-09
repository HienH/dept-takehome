import type { ReportAnswer } from "@/entities/report"
import type { AuditNames, MetricsFile, Question } from "@/shared/domain"

export interface MustWinProps {
  brand: AuditNames["brand"]
  /** The must-win questions only. */
  questions: Question[]
  mustWinMisses: MetricsFile["mustWinMisses"]
  answers: ReportAnswer[]
}
