import type { ReportAnswer } from "@/entities/report"
import type {
  AuditNames,
  KeywordsFile,
  MetricsFile,
  Question,
} from "@/shared/domain"

export interface HeadlineProps {
  audit: AuditNames
  headline: MetricsFile["headline"]
  perEngine: MetricsFile["perEngine"]
  excluded: MetricsFile["excluded"]
  collected: MetricsFile["collected"]
  /** Names the question that carries the most weight. */
  questions: Question[]
  /** Names that question by the search people typed. */
  keywordGroups: KeywordsFile["groups"]
  /** Every answer's result, scored or excluded: one dot each. */
  runs: ReportAnswer["result"][]
}
