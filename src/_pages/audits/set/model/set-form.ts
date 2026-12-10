import {
  SetRoleSchema,
  type QuestionSetFile,
  type SetGroup,
  type SetQuestion,
} from "@/shared/domain"
import { fieldName, ownPrefix } from "./field-names"

/** The groups as the operator set them. A group that names a business stays left out. */
export function groupsFromForm(groups: SetGroup[], form: FormData): SetGroup[] {
  return groups.map((group) => {
    if (group.flaggedNames.length > 0) return group
    const role = SetRoleSchema.parse(form.get(fieldName.role(group.id)))
    const mustWin =
      role !== "leave-out" && form.get(fieldName.mustWin(group.id)) === "on"
    const mustWinWhy = mustWin
      ? textField(form, fieldName.mustWinWhy(group.id))
      : null
    if (mustWin && mustWinWhy === null) {
      throw new Error(`Say why "${group.label}" is must win`)
    }
    return {
      ...group,
      role,
      leaveOutReason:
        role === "leave-out"
          ? textField(form, fieldName.leaveOutReason(group.id))
          : null,
      mustWin,
      mustWinWhy,
    }
  })
}

/** The set's questions without the search questions of groups now left out. */
export function askedQuestions(
  questions: SetQuestion[],
  groups: SetGroup[],
): SetQuestion[] {
  const asked = new Set(
    groups.filter((g) => g.role !== "leave-out").map((g) => g.id),
  )
  return questions.filter((q) => q.groupId === null || asked.has(q.groupId))
}

/**
 * The questions in the form: one per asked group (keeping its id, or the
 * group's id for a new one) and every filled-in question of our own.
 */
export function questionsFromForm(
  set: QuestionSetFile,
  form: FormData,
): SetQuestion[] {
  const fromSearch = set.groups
    .filter((group) => group.role !== "leave-out")
    .flatMap((group): SetQuestion[] => {
      const text = textField(form, fieldName.searchQuestion(group.id))
      if (text === null) return []
      const saved = searchQuestionOf(set, group.id)
      return [
        {
          id: saved?.id ?? group.id,
          groupId: group.id,
          text,
          source: "search",
        },
      ]
    })
  const own = [...form.keys()]
    .filter((name) => name.startsWith(ownPrefix))
    .flatMap((name): SetQuestion[] => {
      const text = textField(form, name)
      if (text === null) return []
      const id = name.slice(ownPrefix.length)
      return [{ id, groupId: null, text, source: "ours" }]
    })
  return [...fromSearch, ...own]
}

/** The group's saved search question, if it has one. */
export function searchQuestionOf(
  set: QuestionSetFile,
  groupId: string,
): SetQuestion | undefined {
  return set.questions.find(
    (q) => q.source === "search" && q.groupId === groupId,
  )
}

/**
 * Our own questions as form slots: the saved ones first, then empty ones with
 * fresh ids ("ours-1", "ours-2", ...) up to `max`.
 */
export function ownSlots(
  set: QuestionSetFile,
  max: number,
): { id: string; text: string }[] {
  const saved = set.questions.filter((q) => q.source === "ours")
  const taken = new Set(set.questions.map((q) => q.id))
  const slots = saved.map(({ id, text }) => ({ id, text }))
  for (let n = 1; slots.length < max; n++) {
    const id = `ours-${n}`
    if (!taken.has(id)) slots.push({ id, text: "" })
  }
  return slots
}

function textField(form: FormData, name: string): string | null {
  const value = form.get(name)
  const text = typeof value === "string" ? value.trim() : ""
  return text === "" ? null : text
}
