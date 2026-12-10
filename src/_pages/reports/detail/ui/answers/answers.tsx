import { sections } from "../../config/sections"
import { engineNames } from "../../config/engine-names"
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
  const entries: AnswerEntry[] = answers.map((answer) => ({
    answerId: answer.result.answerId,
    questionId: answer.result.question.id,
    engine: answer.result.engine,
    named: namedState(answer),
    card: <AnswerCard brand={brand} answer={answer} />,
  }))

  return (
    <Section {...sections.answers}>
      <p>
        Each run asked the question, then asked which business to pick, in the
        same conversation. Open an answer to read both turns as the engine wrote
        them, with the labels the numbers come from.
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
