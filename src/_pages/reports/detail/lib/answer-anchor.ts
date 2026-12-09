import type { ReportAnswer } from "@/entities/report"
import type { Question } from "@/shared/domain"

/** The anchor every answer carries in the raw answers section. */
export function answerAnchorId(answerId: string): string {
  return `answer-${answerId}`
}

/**
 * The answers with these ids, in the order given. An id with no answer means
 * the saved files disagree, so it fails the build rather than drop a link.
 */
export function findAnswers(
  answers: ReportAnswer[],
  ids: string[],
): ReportAnswer[] {
  const byId = new Map(
    answers.map((answer) => [answer.result.answerId, answer]),
  )
  return ids.map((id) => {
    const answer = byId.get(id)
    if (!answer) throw new Error(`No answer with id "${id}" in this report`)
    return answer
  })
}

/** Answers grouped by question, in the order each question first appears. */
export function groupByQuestion(
  answers: ReportAnswer[],
): { question: Question; answers: ReportAnswer[] }[] {
  const groups = new Map<
    string,
    { question: Question; answers: ReportAnswer[] }
  >()
  for (const answer of answers) {
    const { question } = answer.result
    const group = groups.get(question.id) ?? { question, answers: [] }
    group.answers.push(answer)
    groups.set(question.id, group)
  }
  return [...groups.values()]
}
