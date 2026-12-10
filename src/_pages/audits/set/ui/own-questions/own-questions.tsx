"use client"

import { useId, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/shared/ui/button"
import { TextField } from "@/shared/ui/form-field"
import { VisuallyHidden } from "@/shared/ui/visually-hidden"
import { fieldName } from "../../model/field-names"
import { freshOwnId } from "../../model/question-card"
import styles from "./own-questions.module.css"
import type { OwnQuestionsProps } from "./own-questions.types"

/**
 * Our own questions: one box at a time, up to `max`, each removable. A new
 * box takes the focus; removing one hands it to the add button.
 */
export function OwnQuestions({
  saved,
  takenIds,
  max,
  describedBy,
}: OwnQuestionsProps) {
  const [questions, setQuestions] = useState(saved)
  const list = useRef<HTMLOListElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const headingId = useId()

  function add() {
    const id = freshOwnId([...takenIds, ...questions.map((q) => q.id)])
    // Rendered at once, so the new box can take the focus.
    flushSync(() => setQuestions([...questions, { id, text: "" }]))
    list.current
      ?.querySelector<HTMLTextAreaElement>(
        `[name="${fieldName.ownQuestion(id)}"]`,
      )
      ?.focus()
  }

  function remove(id: string) {
    flushSync(() => setQuestions(questions.filter((q) => q.id !== id)))
    addButton.current?.focus()
  }

  return (
    <section aria-labelledby={headingId} className={styles.own}>
      <h3 id={headingId} className={styles.title}>
        Your own questions (optional)
      </h3>
      <p className={styles.hint}>
        No search data behind them, so they count in the plain numbers only. Up
        to {max}.
      </p>
      {questions.length > 0 && (
        <ol ref={list} className={styles.list}>
          {questions.map((question, index) => (
            <li key={question.id} className={styles.item}>
              <TextField
                label={`Own question ${index + 1}`}
                name={fieldName.ownQuestion(question.id)}
                describedBy={describedBy}
                defaultValue={question.text}
                rows={2}
              />
              <Button variant="secondary" onClick={() => remove(question.id)}>
                Remove<VisuallyHidden> own question {index + 1}</VisuallyHidden>
              </Button>
            </li>
          ))}
        </ol>
      )}
      {questions.length < max && (
        <p>
          <Button ref={addButton} variant="secondary" onClick={add}>
            <span aria-hidden="true">+&nbsp;</span>Add your own question
          </Button>
        </p>
      )}
    </section>
  )
}
