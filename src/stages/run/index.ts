import type { AnswerEngine, RunRef } from "../../shared/domain"

export interface RunSummary {
  saved: number
  failed: number
  calls: number
}

/**
 * RUN and SAVE: every question x engine x run, two turns, resumable. Builds
 * its call budget from the attempts already saved in raw/ and failures/.
 */
export function runAnswersStage(_input: {
  ref: RunRef
  engines: AnswerEngine[]
  confirmOutsideWindow: () => Promise<boolean>
}): Promise<RunSummary> {
  throw new Error("not implemented")
}
