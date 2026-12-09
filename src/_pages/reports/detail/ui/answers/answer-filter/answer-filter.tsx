"use client"

import { useId, useState } from "react"
import styles from "./answer-filter.module.css"
import type { AnswerFilterProps } from "./answer-filter.types"

const all = "all"

/**
 * Narrows the answer list by question, engine and whether the brand was named.
 * The server render shows every answer, so the list works without JavaScript.
 */
export function AnswerFilter({
  brand,
  questions,
  engines,
  entries,
}: AnswerFilterProps) {
  const id = useId()
  const [questionId, setQuestionId] = useState(all)
  const [engine, setEngine] = useState(all)
  const [named, setNamed] = useState(all)

  const shown = entries.filter(
    (entry) =>
      (questionId === all || entry.questionId === questionId) &&
      (engine === all || entry.engine === engine) &&
      (named === all || entry.named === named),
  )

  const clearFilters = () => {
    setQuestionId(all)
    setEngine(all)
    setNamed(all)
  }

  return (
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
              value={questionId}
              onChange={(event) => setQuestionId(event.target.value)}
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
              value={engine}
              onChange={(event) => setEngine(event.target.value)}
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
              value={named}
              onChange={(event) => setNamed(event.target.value)}
            >
              <option value={all}>Any</option>
              <option value="named">Named</option>
              <option value="notNamed">Not named</option>
              <option value="notCounted">Left out of the numbers</option>
            </select>
          </div>
        </div>
        <button type="button" className={styles.clear} onClick={clearFilters}>
          Clear filters
        </button>
      </div>

      <p role="status">
        Showing {shown.length} of {entries.length} answers
      </p>

      <ul className={styles.list}>
        {shown.map((entry) => (
          <li key={entry.answerId}>{entry.card}</li>
        ))}
      </ul>
    </>
  )
}
