import type { KeywordsFile, Question } from "@/shared/domain"

/** The search a question came from, as people typed it ("eye test near me"), or the question itself. */
export function searchName(
  question: Question,
  groups: KeywordsFile["groups"],
): string {
  const group = groups.find(({ id }) => id === question.groupId)
  return group?.label ?? question.text
}
