import { engineNames } from "@/shared/config"
import { answerAnchorId } from "./answer-anchor"
import type { AnswerLinkProps } from "./answer-link.types"

/** A same-page link to one raw answer, named by its question, engine and run. */
export function AnswerLink({ answer }: AnswerLinkProps) {
  const { result, run } = answer
  return (
    <a href={`#${answerAnchorId(result.answerId)}`}>
      {result.question.text} ({engineNames[result.engine]}, run {run})
    </a>
  )
}
