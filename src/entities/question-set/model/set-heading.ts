import { specsaversEyeTest } from "@/shared/config"
import { setDate, type QuestionSetFile } from "@/shared/domain"
import { capitalise } from "@/shared/lib/capitalise"

/** How a set is introduced on the home page and its own page. */
export interface SetHeading {
  /** "Eye test questions from London search data, 10 Dec 2026": approval date, or start date for a draft. */
  title: string
  /** "Approved · searches and monthly volumes from DataForSEO (London)". */
  origin: string
}

/** The set's title and origin line, given the name of its first city when it has one. */
export function setHeading(
  set: QuestionSetFile,
  firstCity: string | null,
): SetHeading {
  const service = capitalise(specsaversEyeTest.service)
  const date = setDate(set.approval?.approvedAt ?? set.createdAt)
  const state = set.approval ? "Approved" : "Draft"
  return {
    title: firstCity
      ? `${service} questions from ${firstCity} search data, ${date}`
      : `${service} questions, ${date}`,
    origin: `${state} · searches and monthly volumes from DataForSEO${firstCity ? ` (${firstCity})` : ""}`,
  }
}
