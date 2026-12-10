import type { ReportAnswer } from "@/entities/report"
import type { Question, RunResult } from "@/shared/domain"

/**
 * The anchor of the card that shows this run. Runs of one question on one
 * engine that came out the same way (same named, same pick, or left out for
 * the same reason) share one card, so they share its anchor.
 */
export function answerAnchorId(result: RunResult): string {
  return `answer-${result.question.id}-${result.engine}-${resultKey(result)}`
}

function resultKey(result: RunResult): string {
  if (result.kind === "excluded") return `left-out-${result.reason}`
  const named = result.named ? "named" : "not-named"
  const pick = result.pick.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return `${named}-picked-${pick}`
}

/** Runs that share one card; never empty. */
export type RunGroup = [ReportAnswer, ...ReportAnswer[]]

/** Runs that share a card, in the order each card first appears. */
export function groupSameResult(answers: ReportAnswer[]): RunGroup[] {
  const groups = new Map<string, RunGroup>()
  for (const answer of answers) {
    const id = answerAnchorId(answer.result)
    const group = groups.get(id)
    if (group) group.push(answer)
    else groups.set(id, [answer])
  }
  return [...groups.values()]
}

const runList = new Intl.ListFormat("en-GB", { type: "conjunction" })

/** "run 2" or "runs 1, 2 and 3". */
export function runNumbers(answers: ReportAnswer[]): string {
  const numbers = answers.map(({ run }) => String(run))
  return numbers.length === 1
    ? `run ${numbers[0]}`
    : `runs ${runList.format(numbers)}`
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

/** The URL query that opens the answer list filtered to one question. */
export const questionParam = "question"

/** A link to the answer list, filtered to one question. */
export function questionAnswersHref(
  answersPage: string,
  questionId: string,
): string {
  return `${answersPage}?${questionParam}=${encodeURIComponent(questionId)}`
}
