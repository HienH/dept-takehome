import type {
  AuditNames,
  MetricsFile,
  QuestionSetRef,
  RunManifest,
} from "@/shared/domain"

export interface ScannedProps {
  audit: AuditNames
  /** A sample run is built offline at any hour, outside the scan window. */
  sample: boolean
  manifest: RunManifest
  /** Null for a run from before question sets. */
  questionSet: QuestionSetRef | null
  /** Whether any must-win answer got the third, unmeasured turn. */
  askedWhyNotNamed: boolean
  excluded: MetricsFile["excluded"]
}
