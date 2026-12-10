"use client"

import { ActionResult } from "@/shared/ui/action-result"
import { Button } from "@/shared/ui/button"
import { Disclosure } from "@/shared/ui/disclosure"
import { FormActions } from "@/shared/ui/form-actions"
import { useFormAction } from "../../lib/use-form-action"
import { GroupFields } from "./group-fields"
import styles from "./groups-form.module.css"
import type { GroupRow, GroupsFormProps } from "./groups-form.types"

/**
 * Every keyword group with its role and must win, saved together. The groups
 * left out when the page opened sit in one closed section below the rest.
 */
export function GroupsForm({ rows, action, submitLabel }: GroupsFormProps) {
  const { state, pending, onSubmit } = useFormAction(action)
  const leftOut = rows.filter(({ group }) => group.role === "leave-out")
  const kept = rows.filter(({ group }) => group.role !== "leave-out")
  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <GroupList rows={kept} />
      {leftOut.length > 0 && (
        <Disclosure summary={`Left out (${leftOut.length} groups)`}>
          <GroupList rows={leftOut} />
        </Disclosure>
      )}
      <ActionResult
        pendingText={pending ? "Writing the questions..." : null}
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

function GroupList({ rows }: { rows: GroupRow[] }) {
  return (
    <ul className={styles.groups}>
      {rows.map((row) => (
        <li key={row.group.id}>
          <GroupFields row={row} />
        </li>
      ))}
    </ul>
  )
}
