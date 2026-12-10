import type { AuditNames, Question, RunResult } from "@/shared/domain"

export interface PerQuestionProps {
  audit: AuditNames
  questions: Question[]
  /** Every answer's result; only scored ones get a dot. */
  runs: RunResult[]
  runsPerQuestion: number
  engineCount: number
}
