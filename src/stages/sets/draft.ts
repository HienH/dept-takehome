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
import {
  retryWithReason,
  StructuredCallFailed,
} from "../../shared/lib/retry-with-reason"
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
 * written by us. Usage adds to the set's earlier helper calls; a draft that
 * fails after retries still saves the usage of every paid attempt.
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

  const names = namesToKeepOut(brand)
  let drafted: { value: SetDraft; usage: TurnUsage }
  try {
    drafted = await retryWithReason({
      model: drafter,
      schema: SetDraftSchema,
      name: "questions",
      prompt: (rejection) =>
        setDraftPrompt({ service: brand.service, groups, rejection }),
      problem: (draft) => draftProblem(draft.questions, groups, names),
    })
  } catch (error) {
    if (error instanceof StructuredCallFailed) {
      writeSet(auditSlug, withHelperUsage(set, error.usage))
    }
    throw error
  }

  const fromSearch: SetQuestion[] = drafted.value.questions.map((q) => ({
    id: q.groupId,
    groupId: q.groupId,
    text: q.text,
    source: "search",
  }))
  const ours = set.questions.filter((q) => q.source === "ours")
  const saved = withHelperUsage(
    setDraftQuestions(set, [...fromSearch, ...ours]),
    drafted.usage,
  )
  writeSet(auditSlug, saved)
  return saved
}

function withHelperUsage(
  set: QuestionSetFile,
  usage: TurnUsage,
): QuestionSetFile {
  const helper =
    set.usage.helper === null ? usage : addUsage(set.usage.helper, usage)
  return { ...set, usage: { ...set.usage, helper } }
}

/**
 * Why the draft cannot be used, or null when it can. The reason goes back to
 * the drafter, so it names the group and the rule, never the drafted text or
 * a matched name.
 */
function draftProblem(
  questions: SetDraft["questions"],
  groups: SetDraftGroup[],
  names: string[],
): string | null {
  const drafted = questions.map((q) => q.groupId).sort()
  const asked = groups.map((g) => g.id).sort()
  if (drafted.join() !== asked.join()) {
    return `expected one question for each of [${asked.join(", ")}], with no other group ids`
  }
  for (const q of questions) {
    // With no names, the only problem left is a missing "{city}", which quotes nothing.
    const cityProblem = setQuestionProblem(q.text, [])
    if (cityProblem !== null) {
      return `the question for ${q.groupId}: ${cityProblem}`
    }
    if (setQuestionProblem(q.text, names) !== null) {
      return `the question for ${q.groupId} names a business; name none`
    }
  }
  return null
}
