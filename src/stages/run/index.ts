import type { AnswerEngine, AuditRef } from "../../shared/domain"
import type { CallBudget } from "../../shared/lib/call-budget"

export interface RunSummary {
  saved: number
  failed: number
  calls: number
}

/** RUN and SAVE: every question x engine x run, two turns, resumable. */
export function runAnswersStage(_input: {
  ref: AuditRef
  engines: AnswerEngine[]
  budget: CallBudget
  confirmOutsideWindow: () => Promise<boolean>
}): Promise<RunSummary> {
  throw new Error("not implemented")
}
