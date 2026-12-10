import type { QuestionSetFile } from "@/shared/domain"
import type { OwnQuestion, QuestionCard } from "../model/question-card"
import type { LeftOutProps } from "./left-out"

/** What the question step and the approved view of the set page get. */
export interface StepProps {
  set: QuestionSetFile
  cards: QuestionCard[]
  own: OwnQuestion[]
  leftOut: LeftOutProps["searches"]
}
