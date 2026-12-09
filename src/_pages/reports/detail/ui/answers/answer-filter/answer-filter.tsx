"use client"

import { useId } from "react"
import { useAnswerFilters, useIsHydrated } from "./answer-filter.hooks"
import styles from "./answer-filter.module.css"
import type { AnswerFilterProps } from "./answer-filter.types"
import { all, matchesFilters } from "./filters"

/**
 * Narrows the answer list by question, engine and whether the brand was named.
 * Every card is always rendered and non-matching ones are hidden, so anchors
 * keep working. The controls appear only once JavaScript runs; without it the
 * reader simply sees every answer.
 */
export function AnswerFilter({
  brand,
  questions,
  engines,
  entries,
}: AnswerFilterProps) {
  const id = useId()
  const isHydrated = useIsHydrated()
  const { filters, setFilter, clearFilters } = useAnswerFilters()
  const shownCount = entries.filter((entry) =>
    matchesFilters(entry, filters),
  ).length

  return (
    <>
      {isHydrated && (
        <>
          <div
            role="group"
            aria-labelledby={`${id}-title`}
            className={styles.filters}
          >
            <p id={`${id}-title`} className={styles.title}>
              Filter answers
            </p>
            <div className={styles.fields}>
              <div className={styles.field}>
                <label htmlFor={`${id}-question`}>Question</label>
                <select
                  id={`${id}-question`}
                  value={filters.questionId}
                  onChange={(event) =>
                    setFilter("questionId", event.target.value)
                  }
                >
                  <option value={all}>All questions</option>
                  {questions.map((question) => (
                    <option key={question.id} value={question.id}>
                      {question.text}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor={`${id}-engine`}>Engine</label>
                <select
                  id={`${id}-engine`}
                  value={filters.engine}
                  onChange={(event) => setFilter("engine", event.target.value)}
                >
                  <option value={all}>Both engines</option>
                  {engines.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor={`${id}-named`}>{brand} in the answer</label>
                <select
                  id={`${id}-named`}
                  value={filters.named}
                  onChange={(event) => setFilter("named", event.target.value)}
                >
                  <option value={all}>Any</option>
                  <option value="named">Named</option>
                  <option value="notNamed">Not named</option>
                  <option value="notCounted">Left out of the numbers</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              className={styles.clear}
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>

          <p role="status">
            Showing {shownCount} of {entries.length} answers
          </p>
        </>
      )}

      <ul className={styles.list}>
        {entries.map((entry) => (
          <li key={entry.answerId} hidden={!matchesFilters(entry, filters)}>
            {entry.card}
          </li>
        ))}
      </ul>
    </>
  )
}
