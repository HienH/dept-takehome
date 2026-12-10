import { questionLimits } from "@/shared/config"
import { Section } from "@/shared/ui/section"
import {
  saveQuestionsAction,
  writeQuestionsAction,
} from "../../api/set-actions"
import { QuestionsForm } from "../questions-form"
import type { StepProps } from "../step.types"
import { WriteQuestions } from "../write-questions"

/**
 * Checkpoint 2: one question and must win per group, and the searches left
 * out. Until the questions are written (confirming the groups writes them),
 * only the button to write them shows.
 */
export function QuestionStep({ set, cards, own, leftOut }: StepProps) {
  const drafted = set.questions.some((q) => q.source === "search")
  return (
    <Section id="questions" title="Questions" level={2}>
      {drafted ? (
        <QuestionsForm
          cards={cards}
          own={own}
          takenIds={set.questions.map((q) => q.id)}
          maxOwn={questionLimits.maxOwn}
          leftOut={leftOut}
          action={saveQuestionsAction.bind(null, set.id)}
        />
      ) : (
        <WriteQuestions action={writeQuestionsAction.bind(null, set.id)} />
      )}
    </Section>
  )
}
