import type {
  AuditNames,
  MetricsFile,
  QuestionSetRef,
  RunManifest,
} from "@/shared/domain"

export interface ScannedProps {
  audit: AuditNames
  manifest: RunManifest
  /** Null for a run from before question sets. */
  questionSet: QuestionSetRef | null
  /** Whether any must-win answer got the third, unmeasured turn. */
  askedWhyNotNamed: boolean
  excluded: MetricsFile["excluded"]
  /** Calls and cost: totals and each tested model. */
  cost: MetricsFile["cost"]
}
