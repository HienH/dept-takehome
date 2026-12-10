"use client"

import { useActionState } from "react"
import { ActionError } from "@/shared/ui/action-error"
import { FormActions } from "@/shared/ui/form-actions"
import { TextField } from "@/shared/ui/form-field"
import { SubmitButton } from "@/shared/ui/submit-button"
import { saveAppCheck } from "../../api/save-app-check.action"
import { checkedApps } from "../../config/apps"
import { YesNoField } from "../yes-no-field"
import styles from "./app-check-form.module.css"
import type { AppCheckFormProps } from "./app-check-form.types"

/** Levels 3 and 4 for each app, with the recording that shows them. */
export function AppCheckForm({ runRef, saved }: AppCheckFormProps) {
  const [state, formAction] = useActionState(saveAppCheck, null)
  // After a failed save React resets the form to its defaults, so the
  // defaults become what was entered.
  const draft = state?.draft ?? saved
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="runAudit" value={runRef.auditSlug} />
      <input type="hidden" name="runCity" value={runRef.city} />
      <input type="hidden" name="runDate" value={runRef.date} />
      <div className={styles.apps}>
        {checkedApps.map((app) => {
          const answers = draft[app.key]
          return (
            <fieldset key={app.key} className={styles.app}>
              <legend className={styles.appName}>{app.name}</legend>
              <YesNoField
                legend="Shows available times (level 3)"
                name={`${app.key}-level3`}
                defaultValue={answers.level3}
              />
              <YesNoField
                legend="Books inside the assistant (level 4)"
                name={`${app.key}-level4`}
                defaultValue={answers.level4}
              />
              <TextField
                label="Recording link"
                name={`${app.key}-recordingUrl`}
                type="url"
                hint="The screen recording of the check."
                defaultValue={answers.recordingUrl}
              />
              <TextField
                label="Date checked"
                name={`${app.key}-date`}
                type="date"
                defaultValue={answers.date}
              />
            </fieldset>
          )
        })}
      </div>
      {state && <ActionError failure={state.failure} />}
      <FormActions>
        <SubmitButton pendingLabel="Saving...">Save the app check</SubmitButton>
      </FormActions>
    </form>
  )
}
