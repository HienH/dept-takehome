"use client"

import { useState } from "react"
import type { SetRole } from "@/shared/domain"
import { CheckboxField, TextField } from "@/shared/ui/form-field"
import { SelectField } from "@/shared/ui/select-field"
import { roleLabels } from "../../config/roles"
import { fieldName } from "../../model/field-names"
import styles from "./groups-form.module.css"
import type { GroupFieldsProps } from "./groups-form.types"

const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({
  value,
  label,
}))

/** One group: its searches, then its role (with a reason when left out) and must win (with its why). */
export function GroupFields({ row }: GroupFieldsProps) {
  const { group, searches } = row
  const [role, setRole] = useState<SetRole>(group.role)
  const [mustWin, setMustWin] = useState(group.mustWin)
  const flagged = group.flaggedNames.length > 0

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{group.label}</legend>
      <p className={styles.searches}>Searches: {searches}</p>
      {flagged ? (
        <p className={styles.flagged}>
          Left out: names a business ({group.flaggedNames.join(", ")})
        </p>
      ) : (
        <div className={styles.controls}>
          <SelectField
            label="Role"
            name={fieldName.role(group.id)}
            value={role}
            options={roleOptions}
            onChange={(value) => setRole(value as SetRole)}
          />
          {role === "leave-out" ? (
            <TextField
              label="Why it is left out"
              name={fieldName.leaveOutReason(group.id)}
              defaultValue={group.leaveOutReason ?? ""}
              required
            />
          ) : (
            <div className={styles.mustWin}>
              <CheckboxField
                label="Must win"
                name={fieldName.mustWin(group.id)}
                checked={mustWin}
                onChange={setMustWin}
              />
              {mustWin && (
                <TextField
                  label="Why it is must win"
                  name={fieldName.mustWinWhy(group.id)}
                  defaultValue={group.mustWinWhy ?? ""}
                  rows={2}
                  required
                />
              )}
            </div>
          )}
        </div>
      )}
    </fieldset>
  )
}
