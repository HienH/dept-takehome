import type { FormAction } from "../../lib/use-form-action"
import type { LeftOutProps } from "../left-out"
import type { OwnQuestion, QuestionCard } from "../../model/question-card"

export interface QuestionsFormProps {
  cards: QuestionCard[]
  own: OwnQuestion[]
  /** Every question id in the set, so a new own question gets a fresh one. */
  takenIds: string[]
  maxOwn: number
  leftOut: LeftOutProps["searches"]
  action: FormAction
}
