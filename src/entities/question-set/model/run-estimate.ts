import { run } from "@/shared/config"
import { estimateRunUsd } from "@/shared/config/pricing"
import {
  EngineIdSchema,
  estimateRunCalls,
  type QuestionSetFile,
} from "@/shared/domain"

/**
 * The worst case for one run of the set in any city: every question asked
 * (a city can only skip some) and turn 3 on every must-win run.
 */
export function runEstimate(set: QuestionSetFile) {
  const mustWinGroups = new Set(
    set.groups.filter((group) => group.mustWin).map((group) => group.id),
  )
  const questions = set.questions.length
  const mustWin = set.questions.filter(
    (question) =>
      question.groupId !== null && mustWinGroups.has(question.groupId),
  ).length
  const calls = estimateRunCalls({
    questions,
    mustWin,
    runsPerQuestion: run.runsPerQuestion,
    engines: EngineIdSchema.options.length,
  })
  return { questions, mustWin, calls, usd: estimateRunUsd(calls) }
}
