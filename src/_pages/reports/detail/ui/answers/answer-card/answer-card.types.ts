import type { RunGroup } from "../../../lib/answer-anchor"
import type { AuditNames } from "@/shared/domain"

export interface AnswerCardProps {
  brand: AuditNames["brand"]
  /** Runs of one question on one engine with the same result, in run order. */
  runs: RunGroup
}
