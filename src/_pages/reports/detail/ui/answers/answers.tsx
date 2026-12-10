import { sections } from "../../config/sections"
import { engineNames } from "../../config/engine-names"
import { answerAnchorId, groupSameResult } from "../../lib/answer-anchor"
import { Section } from "@/shared/ui/section"
import { AnswerCard } from "./answer-card"
import { AnswerFilter } from "./answer-filter"
import type { AnswerEntry } from "./answer-filter"
import type { AnswersProps } from "./answers.types"
import { namedState } from "./named-state"

export function Answers({ brand, answers }: AnswersProps) {
  const questions = [
    ...new Map(
      answers.map(({ result }) => [result.question.id, result.question]),
    ).values(),
  ]
  const engines = [...new Set(answers.map(({ result }) => result.engine))]
  const entries: AnswerEntry[] = groupSameResult(answers).map((runs) => {
    const { result } = runs[0]
    return {
      id: answerAnchorId(result),
      questionId: result.question.id,
      engine: result.engine,
      named: namedState(runs[0]),
      card: <AnswerCard brand={brand} runs={runs} />,
    }
  })

  return (
    <Section {...sections.answers}>
      <p>
        Each run asked the question, then asked which business to pick, in the
        same conversation. Runs of a question on one model that came out the
        same way share one entry. Open an entry to read both turns as the model
        wrote them, with the labels the numbers come from.
      </p>
      <AnswerFilter
        brand={brand}
        questions={questions.map(({ id, text }) => ({ id, text }))}
        engines={engines.map((id) => ({ id, name: engineNames[id] }))}
        entries={entries}
      />
    </Section>
  )
}
