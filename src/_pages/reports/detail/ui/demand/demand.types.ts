import type { ReportAnswer } from "@/entities/report"
import type {
  AuditNames,
  KeywordsFile,
  MetricsFile,
  Question,
  QuestionsFile,
} from "@/shared/domain"

export interface DemandProps {
  audit: AuditNames
  demandAtRisk: MetricsFile["demandAtRisk"]
  /** Monthly searches behind the weighted questions, from the metrics. */
  weightedVolume: MetricsFile["headline"]["named"]["weighted"]["totalVolume"]
  widerDemand: MetricsFile["widerDemand"]
  /** Answer ids of must-win questions that left the brand out. */
  mustWinMisses: MetricsFile["mustWinMisses"]
  questions: Question[]
  /** Groups, left-out keywords and the fx rate. */
  keywords: KeywordsFile
  flaggedKeywords: QuestionsFile["flaggedKeywords"]
  /** To name and link the must-win misses. */
  answers: ReportAnswer[]
  /** The page the answers are on: the audit tab. */
  answersPage: string
}
