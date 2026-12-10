import {
  searchVolume,
  type KeywordMetric,
  type KeywordsFile,
  type QuestionSetFile,
  type SetGroup,
} from "@/shared/domain"
import { capitalise } from "@/shared/lib/capitalise"
import { formatWhole } from "@/shared/lib/format-number"
import type { OwnQuestion, QuestionCard } from "./question-card"
import { searchVolumes } from "./search-volumes"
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
      facts: factsLine(group, volumes, city),
      searches: searchVolumes(group, [
        ...set.suggestions,
        ...(volumes === null ? [] : savedMetrics(volumes)),
      ]),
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
  return [
    volume !== null && city !== null
      ? `${formatWhole(volume)} a month in ${city}`
      : null,
    group.role === "wider" ? "wider demand" : null,
  ]
    .filter((fact) => fact !== null)
    .map(keepTogether)
    .join(" · ")
}

/** Every search in a saved volumes file, with its volume. */
function savedMetrics(volumes: KeywordsFile): KeywordMetric[] {
  return [
    ...volumes.groups.flatMap((group) => group.keywords),
    ...volumes.leftOut,
  ].map(({ keyword, volume }) => ({
    keyword,
    volume,
    cpcUsd: null,
    competition: null,
  }))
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
