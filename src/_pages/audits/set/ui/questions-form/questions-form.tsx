"use client"

import { useId } from "react"
import { ActionResult } from "@/shared/ui/action-result"
import { Button } from "@/shared/ui/button"
import { FormActions } from "@/shared/ui/form-actions"
import { TextField } from "@/shared/ui/form-field"
import { roleLabels } from "../../config/roles"
import { fieldName } from "../../model/field-names"
import { useFormAction } from "../../lib/use-form-action"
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
        <p id={`${id}-city`} className={styles.hint}>
          Write <code>{"{city}"}</code> where the city goes. A question never
          names a business.
        </p>
        {rows.map(({ group, searches, text }) => (
          <TextField
            key={group.id}
            label={group.label}
            name={fieldName.searchQuestion(group.id)}
            hint={`${roleLabels[group.role]}${group.mustWin ? ", must win" : ""}. Searches: ${searches}`}
            describedBy={`${id}-city`}
            defaultValue={text}
            rows={2}
          />
        ))}
      </fieldset>
      <fieldset className={styles.part}>
        <legend className={styles.legend}>Our own questions (optional)</legend>
        <p className={styles.hint}>
          Up to {own.length}, marked &ldquo;written by us, no search
          volume&rdquo;. They count in the plain numbers only.
        </p>
        {own.map((slot, index) => (
          <TextField
            key={slot.id}
            label={`Own question ${index + 1}`}
            name={fieldName.ownQuestion(slot.id)}
            describedBy={`${id}-city`}
            defaultValue={slot.text}
            rows={2}
          />
        ))}
      </fieldset>
      <TextField
        label="Note for this version (optional)"
        name={fieldName.note}
        hint="Saved with the approval, next to the change note."
        rows={2}
      />
      <ActionResult
        pendingText={pending ? "Saving..." : null}
        failure={state.failure}
        message={state.message}
      />
      <FormActions>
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
      </FormActions>
    </form>
  )
}
