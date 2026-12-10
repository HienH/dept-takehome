"use client"

import { ActionResult } from "@/shared/ui/action-result"
import { Button } from "@/shared/ui/button"
import { FormActions } from "@/shared/ui/form-actions"
import { Panel } from "@/shared/ui/panel"
import { useFormAction } from "../../lib/use-form-action"
import styles from "./write-questions.module.css"
import type { WriteQuestionsProps } from "./write-questions.types"

/**
 * Confirming the groups writes the questions; this shows only when that
 * failed, to try again. The outcome stays in the same live region.
 */
export function WriteQuestions({ action }: WriteQuestionsProps) {
  const { state, pending, onSubmit } = useFormAction(action)
  return (
    <>
      <Panel>
        <form onSubmit={onSubmit} className={styles.box}>
          <p>The questions are not written yet.</p>
          <FormActions>
            <Button type="submit" disabled={pending}>
              Write questions
            </Button>
          </FormActions>
        </form>
      </Panel>
      <ActionResult
        pendingText={pending ? "Writing the questions..." : null}
        failure={state.failure}
        message={state.message}
      />
    </>
  )
}
