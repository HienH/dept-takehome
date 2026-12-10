"use client"

import { Button } from "@/shared/ui/button"
import fields from "../field/field.module.css"
import { FormStatus } from "../form-status"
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
      <FormStatus state={state} pending={pending} pendingText="Saving..." />
      <div className={fields.actions}>
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
