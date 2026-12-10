import type { AuditNames, MetricsFile, Question } from "@/shared/domain"

export interface MustWinProps {
  brand: AuditNames["brand"]
  /** The must-win questions only. */
  questions: Question[]
  /** Each weighted question's left-out count, as counted by the metrics. */
  demandRows: MetricsFile["demandAtRisk"]["perQuestion"]
  /** Each must-win question's left-out answers by model, as counted by the metrics. */
  byEngine: MetricsFile["mustWinByEngine"]
  /** The page the answers are on: the questions tab. */
  answersPage: string
}
