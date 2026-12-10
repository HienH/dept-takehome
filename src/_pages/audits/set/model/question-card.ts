// No domain imports: client forms use these types too.
import type { SearchVolume } from "./search-volumes"

/** One asked search group on the set page, with its question. */
export interface QuestionCard {
  groupId: string
  /** The group's name in sentence case: "Book eye test". */
  title: string
  /** "930 a month in London · wider demand", or "" when neither is known. */
  facts: string
  /** The group's searches, biggest first, for the closed dropdown. */
  searches: SearchVolume[]
  mustWin: boolean
  /** The saved question, or "" while none is written. */
  question: string
}

/** One of our own questions: no group, no searches. */
export interface OwnQuestion {
  id: string
  text: string
}

/** A fresh id for a new own question: "ours-1", "ours-2", ... not yet taken. */
export function freshOwnId(taken: string[]): string {
  let n = 1
  while (taken.includes(`ours-${n}`)) n++
  return `ours-${n}`
}
