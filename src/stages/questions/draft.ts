import {
  checkQuestionText,
  mentionsName,
  type StructuredModel,
  type TurnUsage,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { DraftSchema, draftPrompt, type Draft, type DraftGroup } from "./prompt"

type DraftedQuestion = Draft["questions"][number]

/**
 * Drafts one question per group, most ready to book first. A draft that fails
 * the checks is rejected and redrafted through the retry wrapper, with the
 * reason in the next prompt; when every try fails, the last reason is thrown.
 * Usage sums every paid attempt.
 */
export async function draftQuestions(input: {
  drafter: StructuredModel
  service: string
  city: string
  groups: DraftGroup[]
  namesToKeepOut: string[]
}): Promise<{ questions: DraftedQuestion[]; usage: TurnUsage }> {
  const { drafter, service, city, groups } = input
  const usages: TurnUsage[] = []
  let rejection: string | null = null
  const questions = await withRetry(async () => {
    const { system, prompt } = draftPrompt({ service, city, groups, rejection })
    const { value, usage } = await drafter.generate({
      system,
      prompt,
      schema: DraftSchema,
      name: "questions",
    })
    usages.push(usage)
    rejection = draftProblem(
      value.questions,
      groups,
      city,
      input.namesToKeepOut,
    )
    if (rejection !== null) throw new Error(rejection)
    return value.questions
  })
  return { questions, usage: sumUsage(usages) }
}

/** Why a question cannot be asked, or null when it can. */
export function questionProblem(
  text: string,
  city: string,
  namesToKeepOut: string[],
): string | null {
  const { ok, matched } = checkQuestionText(text, namesToKeepOut)
  if (!ok) return `"${text}" names a business: ${matched.join(", ")}`
  if (!mentionsName(text, [city])) return `"${text}" does not name ${city}`
  return null
}

function draftProblem(
  questions: DraftedQuestion[],
  groups: DraftGroup[],
  city: string,
  namesToKeepOut: string[],
): string | null {
  const drafted = questions.map((q) => q.groupId).sort()
  const asked = groups.map((g) => g.id).sort()
  if (drafted.join() !== asked.join()) {
    return `expected one question for each of [${asked.join(", ")}], got [${drafted.join(", ")}]`
  }
  for (const q of questions) {
    const problem = questionProblem(q.text, city, namesToKeepOut)
    if (problem !== null) return problem
  }
  return null
}

function sumUsage(usages: TurnUsage[]): TurnUsage {
  return usages.reduce((a, b) => ({
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    reasoningTokens: a.reasoningTokens + b.reasoningTokens,
    searchCalls: a.searchCalls + b.searchCalls,
    costUsd: a.costUsd + b.costUsd,
    searchCostEstimated: a.searchCostEstimated || b.searchCostEstimated,
  }))
}
