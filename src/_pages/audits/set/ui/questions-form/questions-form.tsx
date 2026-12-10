"use client"

import { useId } from "react"
import { Button } from "@/shared/ui/button"
import { roleLabels } from "../../config/roles"
import { fieldName } from "../../model/field-names"
import { useFormAction } from "../../lib/use-form-action"
import fields from "../field/field.module.css"
import { FormStatus } from "../form-status"
import styles from "./questions-form.module.css"
import type { QuestionsFormProps } from "./questions-form.types"

/** Checkpoint 2: the question texts, our own questions and an optional note; save or approve. */
export function QuestionsForm({ rows, own, action }: QuestionsFormProps) {
  const { state, pending, onSubmit } = useFormAction(action)
  const id = useId()

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <fieldset className={styles.part}>
        <legend className={styles.legend}>One question per search group</legend>
        <p id={`${id}-city`} className={fields.hint}>
          Write <code>{"{city}"}</code> where the city goes. A question never
          names a business.
        </p>
        {rows.map(({ group, searches, text }) => (
          <div key={group.id} className={fields.field}>
            <label
              htmlFor={`${id}-${group.id}`}
              className={`${fields.label} ${styles.question}`}
            >
              {group.label}
            </label>
            <p id={`${id}-${group.id}-about`} className={fields.hint}>
              {roleLabels[group.role]}
              {group.mustWin && ", must win"}. Searches: {searches}
            </p>
            <textarea
              id={`${id}-${group.id}`}
              name={fieldName.searchQuestion(group.id)}
              defaultValue={text}
              rows={2}
              aria-describedby={`${id}-${group.id}-about ${id}-city`}
              className={fields.input}
            />
          </div>
        ))}
      </fieldset>
      <fieldset className={styles.part}>
        <legend className={styles.legend}>Our own questions (optional)</legend>
        <p className={fields.hint}>
          Up to {own.length}, marked &ldquo;written by us, no search
          volume&rdquo;. They count in the plain numbers only.
        </p>
        {own.map((slot, index) => (
          <div key={slot.id} className={fields.field}>
            <label
              htmlFor={`${id}-${slot.id}`}
              className={`${fields.label} ${styles.question}`}
            >
              Own question {index + 1}
            </label>
            <textarea
              id={`${id}-${slot.id}`}
              name={fieldName.ownQuestion(slot.id)}
              defaultValue={slot.text}
              rows={2}
              aria-describedby={`${id}-city`}
              className={fields.input}
            />
          </div>
        ))}
      </fieldset>
      <div className={fields.field}>
        <label htmlFor={`${id}-note`} className={fields.label}>
          Note for this version (optional)
        </label>
        <p id={`${id}-note-about`} className={fields.hint}>
          Saved with the approval, next to the change note.
        </p>
        <textarea
          id={`${id}-note`}
          name={fieldName.note}
          rows={2}
          aria-describedby={`${id}-note-about`}
          className={fields.input}
        />
      </div>
      <FormStatus state={state} pending={pending} pendingText="Saving..." />
      <div className={fields.actions}>
        <Button
          type="submit"
          name={fieldName.intent}
          value="approve"
          disabled={pending}
        >
          Approve questions
        </Button>
        <Button
          type="submit"
          variant="secondary"
          name={fieldName.intent}
          value="save"
          disabled={pending}
        >
          Save draft
        </Button>
      </div>
    </form>
  )
}
