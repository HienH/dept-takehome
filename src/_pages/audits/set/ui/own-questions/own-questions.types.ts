import type { OwnQuestion } from "../../model/question-card"

export interface OwnQuestionsProps {
  /** The set's saved own questions. */
  saved: OwnQuestion[]
  /** Every question id in the set, so a new one gets a fresh id. */
  takenIds: string[]
  max: number
  /** The id of the hint about {city}, read with each box. */
  describedBy: string
}
