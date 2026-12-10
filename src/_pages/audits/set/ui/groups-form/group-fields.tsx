"use client"

import { useId, useState } from "react"
import type { SetRole } from "@/shared/domain"
import { SelectField } from "@/shared/ui/select-field"
import { roleLabels } from "../../config/roles"
import { fieldName } from "../../model/field-names"
import fields from "../field/field.module.css"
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
  const id = useId()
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
            <div className={fields.field}>
              <label htmlFor={`${id}-reason`} className={fields.label}>
                Why it is left out
              </label>
              <input
                id={`${id}-reason`}
                name={fieldName.leaveOutReason(group.id)}
                defaultValue={group.leaveOutReason ?? ""}
                required
                className={fields.input}
              />
            </div>
          ) : (
            <div className={styles.mustWin}>
              <label className={fields.check}>
                <input
                  type="checkbox"
                  name={fieldName.mustWin(group.id)}
                  checked={mustWin}
                  onChange={(event) => setMustWin(event.target.checked)}
                />
                Must win
              </label>
              {mustWin && (
                <div className={fields.field}>
                  <label htmlFor={`${id}-why`} className={fields.label}>
                    Why it is must win
                  </label>
                  <textarea
                    id={`${id}-why`}
                    name={fieldName.mustWinWhy(group.id)}
                    defaultValue={group.mustWinWhy ?? ""}
                    required
                    rows={2}
                    className={fields.input}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </fieldset>
  )
}
