"use client"

import { ActionResult } from "@/shared/ui/action-result"
import { Button } from "@/shared/ui/button"
import { FormActions } from "@/shared/ui/form-actions"
import { useFormAction } from "../../lib/use-form-action"
import styles from "./copy-set.module.css"
import type { CopySetProps } from "./copy-set.types"

/** "Edit as a new set": an approved set never changes, so edits go into a copy. */
export function CopySet({ action }: CopySetProps) {
  const { state, pending, onSubmit } = useFormAction(action)
  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <ActionResult
        pendingText={pending ? "Copying..." : null}
        failure={state.failure}
        message={state.message}
      />
      <FormActions>
        <Button type="submit" variant="secondary" disabled={pending}>
          Edit as a new set
        </Button>
      </FormActions>
    </form>
  )
}
