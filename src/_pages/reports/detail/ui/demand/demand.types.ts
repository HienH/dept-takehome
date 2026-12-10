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
  /** Lower-intent questions: shown with a star, kept out of the total. */
  widerDemand: MetricsFile["widerDemand"]
  questions: Question[]
  /** Groups, left-out keywords and the fx rate. */
  keywords: KeywordsFile
  flaggedKeywords: QuestionsFile["flaggedKeywords"]
  /** The limits tab, where "How to read these numbers" lives. */
  limitsPage: string
}
