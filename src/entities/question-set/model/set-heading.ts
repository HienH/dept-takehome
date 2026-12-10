import { specsaversEyeTest } from "@/shared/config"
import { setDate, type QuestionSetFile } from "@/shared/domain"
import { capitalise } from "@/shared/lib/capitalise"

/** How a set is introduced on the home page and its own page. */
export interface SetHeading {
  /** "Eye test questions from London search data". */
  title: string
  /** "Approved 10 Dec 2026 · searches and monthly volumes from DataForSEO (Google, London)". */
  origin: string
}

/** The set's title and origin line, given the name of its first city when it has one. */
export function setHeading(
  set: QuestionSetFile,
  firstCity: string | null,
): SetHeading {
  const service = capitalise(specsaversEyeTest.service)
  const state = set.approval
    ? `Approved ${setDate(set.approval.approvedAt)}`
    : `Draft, started ${setDate(set.createdAt)}`
  const source = firstCity ? `Google, ${firstCity}` : "Google"
  return {
    title: firstCity
      ? `${service} questions from ${firstCity} search data`
      : `${service} questions`,
    origin: `${state} · searches and monthly volumes from DataForSEO (${source})`,
  }
}
