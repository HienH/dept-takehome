import type { ReportAnswer } from "@/entities/report"
import type { AuditNames, MetricsFile, Question } from "@/shared/domain"

export interface MustWinProps {
  brand: AuditNames["brand"]
  /** The must-win questions only. */
  questions: Question[]
  mustWinMisses: MetricsFile["mustWinMisses"]
  /** Each weighted question's left-out count, as counted by the metrics. */
  demandRows: MetricsFile["demandAtRisk"]["perQuestion"]
  answers: ReportAnswer[]
  /** The page the answers are on: the audit tab. */
  answersPage: string
}
