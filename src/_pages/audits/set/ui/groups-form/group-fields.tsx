"use client"

import { useState } from "react"
import type { SetRole } from "@/shared/domain"
import { TextField } from "@/shared/ui/form-field"
import { SelectField } from "@/shared/ui/select-field"
import { roleLabels, roleNotes } from "../../config/roles"
import { fieldName } from "../../model/field-names"
import { SearchList } from "../search-list"
import styles from "./groups-form.module.css"
import type { GroupFieldsProps } from "./groups-form.types"

const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({
  value,
  label,
}))

/** One group: its intent (with a reason when left out), then its searches, closed. */
export function GroupFields({ row }: GroupFieldsProps) {
  const { group, searches, readyNote } = row
  const [role, setRole] = useState<SetRole>(group.role)
  const flagged = group.flaggedNames.length > 0

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{group.label}</legend>
      {flagged ? (
        <p className={styles.flagged}>
          Left out: names a business ({group.flaggedNames.join(", ")})
        </p>
      ) : (
        <div className={styles.controls}>
          <div className={styles.intent}>
            <SelectField
              label="Intent"
              name={fieldName.role(group.id)}
              value={role}
              options={roleOptions}
              onChange={(value) => setRole(value as SetRole)}
            />
            <p className={styles.note} aria-live="polite">
              {role === "ready" ? readyNote : roleNotes[role]}
            </p>
          </div>
          {role === "leave-out" && (
            <TextField
              label="Why it is left out"
              name={fieldName.leaveOutReason(group.id)}
              defaultValue={group.leaveOutReason ?? ""}
              required
            />
          )}
        </div>
      )}
      <SearchList searches={searches} />
    </fieldset>
  )
}
