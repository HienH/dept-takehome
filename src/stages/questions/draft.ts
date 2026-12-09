import {
  checkQuestionText,
  mentionsBrand,
  type StructuredModel,
  type TurnUsage,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { DraftSchema, draftPrompt, type Draft, type DraftGroup } from "./prompt"

type DraftedQuestion = Draft["questions"][number]

/**
 * Drafts one question per group, most ready to book first. A draft that fails
 * the checks is rejected and redrafted through the retry wrapper; when every
 * try fails, the last reason is thrown. Usage sums every paid attempt.
 */
export async function draftQuestions(input: {
  drafter: StructuredModel
  service: string
  city: string
  groups: DraftGroup[]
  namesToKeepOut: string[]
}): Promise<{ questions: DraftedQuestion[]; usage: TurnUsage }> {
  const { drafter, service, city, groups } = input
  const { system, prompt } = draftPrompt({ service, city, groups })
  const usages: TurnUsage[] = []
  const questions = await withRetry(async () => {
    const { value, usage } = await drafter.generate({
      system,
      prompt,
      schema: DraftSchema,
      name: "questions",
    })
    usages.push(usage)
    checkDraft(value.questions, groups, city, input.namesToKeepOut)
    return value.questions
  })
  return { questions, usage: sumUsage(usages) }
}

/** Throws the first reason a draft cannot be used. */
export function checkQuestion(
  text: string,
  city: string,
  namesToKeepOut: string[],
): void {
  const { ok, matched } = checkQuestionText(text, namesToKeepOut)
  if (!ok) throw new Error(`"${text}" names a business: ${matched.join(", ")}`)
  // The same whole-word matcher as the brand spellings.
  if (!mentionsBrand(text, [city])) {
    throw new Error(`"${text}" does not name ${city}`)
  }
}

function checkDraft(
  questions: DraftedQuestion[],
  groups: DraftGroup[],
  city: string,
  namesToKeepOut: string[],
): void {
  const drafted = questions.map((q) => q.groupId).sort()
  const asked = groups.map((g) => g.id).sort()
  if (drafted.join() !== asked.join()) {
    throw new Error(
      `Expected one question for each of [${asked.join(", ")}], got [${drafted.join(", ")}]`,
    )
  }
  for (const q of questions) checkQuestion(q.text, city, namesToKeepOut)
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
