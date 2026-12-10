import {
  searchVolume,
  type KeywordsFile,
  type QuestionSetFile,
  type SetGroup,
} from "@/shared/domain"
import { capitalise } from "@/shared/lib/capitalise"
import { formatWhole } from "@/shared/lib/format-number"
import type { OwnQuestion, QuestionCard } from "./question-card"
import { searchQuestionOf } from "./set-form"

/**
 * One card per asked group, in the set's order, each with its monthly volume
 * in the first city when the saved volumes have it.
 */
export function questionCards(
  set: QuestionSetFile,
  volumes: KeywordsFile | null,
  city: string | null,
): QuestionCard[] {
  return set.groups
    .filter((group) => group.role !== "leave-out")
    .map((group) => ({
      groupId: group.id,
      title: capitalise(group.label),
      searches: group.searches,
      facts: factsLine(group, volumes, city),
      mustWin: group.mustWin,
      question: searchQuestionOf(set, group.id)?.text ?? "",
    }))
}

/** "930 a month in London · wider demand". */
function factsLine(
  group: SetGroup,
  volumes: KeywordsFile | null,
  city: string | null,
): string {
  const volume = volumes === null ? null : searchVolume(group.searches, volumes)
  const facts = [
    volume !== null && city !== null
      ? `${formatWhole(volume)} a month in ${city}`
      : null,
    group.role === "wider" ? "wider demand" : null,
  ]
    .filter((fact) => fact !== null)
    .map(keepTogether)
  return facts.join(" · ")
}

/** Non-breaking spaces, so "930 a month in London" never splits across lines. */
function keepTogether(text: string): string {
  return text.replaceAll(" ", "\u00a0")
}

/** The set's own questions, in their saved order. */
export function ownQuestions(set: QuestionSetFile): OwnQuestion[] {
  return set.questions
    .filter((q) => q.source === "ours")
    .map(({ id, text }) => ({ id, text }))
}
