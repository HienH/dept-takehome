import type { AnswerEntry } from "./answer-filter.types"

/** The option value that turns a filter off. */
export const all = "all"

export interface Filters {
  questionId: string
  engine: string
  named: string
}

export const noFilters: Filters = { questionId: all, engine: all, named: all }

export function matchesFilters(entry: AnswerEntry, filters: Filters): boolean {
  return (
    (filters.questionId === all || entry.questionId === filters.questionId) &&
    (filters.engine === all || entry.engine === filters.engine) &&
    (filters.named === all || entry.named === filters.named)
  )
}
