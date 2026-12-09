import type {
  KeywordsFile,
  MetricsFile,
  Question,
  QuestionsFile,
} from "@/shared/domain"

export interface DemandProps {
  demandAtRisk: MetricsFile["demandAtRisk"]
  widerDemand: MetricsFile["widerDemand"]
  mustWinMisses: MetricsFile["mustWinMisses"]
  questions: Question[]
  /** Groups, left-out keywords and the fx rate. */
  keywords: KeywordsFile
  flaggedKeywords: QuestionsFile["flaggedKeywords"]
}
