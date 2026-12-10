"use client"

import { ActionResult } from "@/shared/ui/action-result"
import { Button } from "@/shared/ui/button"
import { FormActions } from "@/shared/ui/form-actions"
import { useFormAction } from "../../lib/use-form-action"
import { GroupFields } from "./group-fields"
import styles from "./groups-form.module.css"
import type { GroupsFormProps } from "./groups-form.types"

/** Every keyword group with its role and must win, saved together. */
export function GroupsForm({ rows, action, submitLabel }: GroupsFormProps) {
  const { state, pending, onSubmit } = useFormAction(action)
  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <ul className={styles.groups}>
        {rows.map((row) => (
          <li key={row.group.id}>
            <GroupFields row={row} />
          </li>
        ))}
      </ul>
      <ActionResult
        pendingText={pending ? "Saving..." : null}
        failure={state.failure}
        message={state.message}
      />
      <FormActions>
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
      </FormActions>
    </form>
  )
}
