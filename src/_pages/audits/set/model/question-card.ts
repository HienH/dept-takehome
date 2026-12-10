// No domain imports: client forms use these types too.

/** One asked search group on the set page, with its question. */
export interface QuestionCard {
  groupId: string
  /** The group's name in sentence case: "Book eye test". */
  title: string
  /** The group's searches: "book eye test", "eye test appointment". */
  searches: string[]
  /** "930 a month in London · wider demand", or "" when neither applies. */
  facts: string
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
