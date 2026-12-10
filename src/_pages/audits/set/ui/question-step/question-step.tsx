import { questionLimits } from "@/shared/config"
import { estimateHelperUsd } from "@/shared/config/pricing"
import { formatUsd } from "@/shared/lib/format-number"
import { Section } from "@/shared/ui/section"
import {
  saveQuestionsAction,
  writeQuestionsAction,
} from "../../api/set-actions"
import { QuestionsForm } from "../questions-form"
import type { StepProps } from "../step.types"
import { WriteQuestions } from "../write-questions"

/** Checkpoint 2: the optional paid draft, then one question and must win per group, and the searches left out. */
export function QuestionStep({ set, cards, own, leftOut }: StepProps) {
  return (
    <Section id="questions" title="Questions" level={2}>
      <WriteQuestions
        action={writeQuestionsAction.bind(null, set.id)}
        estimate={formatUsd(estimateHelperUsd("draft"))}
        drafted={set.questions.some((q) => q.source === "search")}
      />
      <QuestionsForm
        cards={cards}
        own={own}
        takenIds={set.questions.map((q) => q.id)}
        maxOwn={questionLimits.maxOwn}
        leftOut={leftOut}
        action={saveQuestionsAction.bind(null, set.id)}
      />
    </Section>
  )
}
