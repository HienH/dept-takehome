import { questionLimits } from "../../shared/config"
import {
  addUsage,
  namesToKeepOut,
  setDraftQuestions,
  setQuestionProblem,
  type BrandSettings,
  type QuestionSetFile,
  type SetQuestion,
  type StructuredModel,
  type TurnUsage,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { readSet, writeSet } from "../../shared/store/sets"
import {
  SetDraftSchema,
  setDraftPrompt,
  type SetDraft,
  type SetDraftGroup,
} from "./draft-prompt"

/**
 * Drafts one "{city}" question per ready or wider group of a set whose groups
 * are confirmed. Redrafting replaces the search questions and keeps the ones
 * written by us. Usage adds to the set's earlier helper calls.
 */
export async function runDraftSetStage(input: {
  brand: BrandSettings
  auditSlug: string
  setId: string
  drafter: StructuredModel
}): Promise<QuestionSetFile> {
  const { brand, auditSlug, setId, drafter } = input
  const set = readSet(auditSlug, setId)
  if (set.status !== "groups-confirmed") {
    throw new Error(
      `Set ${set.id} is ${set.status}; questions are written once its groups are confirmed`,
    )
  }
  const groups = set.groups
    .filter((group) => group.role !== "leave-out")
    .map((group) => ({ id: group.id, searches: group.searches }))
  if (groups.length === 0) throw new Error(`Set ${set.id} asks no group`)
  if (groups.length > questionLimits.maxFromSearch) {
    throw new Error(
      `Set ${set.id} asks ${groups.length} groups; at most ${questionLimits.maxFromSearch} can have a question`,
    )
  }

  const drafted = await draftSetQuestions({
    drafter,
    service: brand.service,
    groups,
    names: namesToKeepOut(brand),
  })
  const fromSearch: SetQuestion[] = drafted.questions.map((q) => ({
    id: q.groupId,
    groupId: q.groupId,
    text: q.text,
    source: "search",
  }))
  const ours = set.questions.filter((q) => q.source === "ours")
  const next = setDraftQuestions(set, [...fromSearch, ...ours])
  const helper =
    set.usage.helper === null
      ? drafted.usage
      : addUsage(set.usage.helper, drafted.usage)
  const saved = { ...next, usage: { ...next.usage, helper } }
  writeSet(auditSlug, saved)
  return saved
}

/**
 * A draft that fails the checks is rejected and redrafted through the retry
 * wrapper, with the reason in the next prompt; when every try fails, the last
 * reason is thrown and nothing is saved. Usage sums every paid attempt.
 */
async function draftSetQuestions(input: {
  drafter: StructuredModel
  service: string
  groups: SetDraftGroup[]
  names: string[]
}): Promise<{ questions: SetDraft["questions"]; usage: TurnUsage }> {
  const { drafter, service, groups, names } = input
  const usages: TurnUsage[] = []
  let rejection: string | null = null
  const questions = await withRetry(async () => {
    const { system, prompt } = setDraftPrompt({ service, groups, rejection })
    const { value, usage } = await drafter.generate({
      system,
      prompt,
      schema: SetDraftSchema,
      name: "questions",
    })
    usages.push(usage)
    rejection = draftProblem(value.questions, groups, names)
    if (rejection !== null) throw new Error(rejection)
    return value.questions
  })
  return { questions, usage: usages.reduce(addUsage) }
}

function draftProblem(
  questions: SetDraft["questions"],
  groups: SetDraftGroup[],
  names: string[],
): string | null {
  const drafted = questions.map((q) => q.groupId).sort()
  const asked = groups.map((g) => g.id).sort()
  if (drafted.join() !== asked.join()) {
    return `expected one question for each of [${asked.join(", ")}], got [${drafted.join(", ")}]`
  }
  for (const q of questions) {
    const problem = setQuestionProblem(q.text, names)
    if (problem !== null) return `"${q.text}": ${problem}`
  }
  return null
}
