"use client"

import { useActionState } from "react"
import { ActionError } from "@/shared/ui/action-error"
import { SubmitButton } from "@/shared/ui/submit-button"
import { startCityRunAction } from "../../api/start-run.action"
import styles from "./start-run-form.module.css"
import type { StartRunFormProps } from "./start-run-form.types"

/** One button that names the cost: the key check, then the run. */
export function StartRunForm({ setId, city }: StartRunFormProps) {
  const [failure, formAction] = useActionState(startCityRunAction, null)
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="setId" value={setId} />
      <input type="hidden" name="city" value={city} />
      <div>
        <SubmitButton pendingLabel="Checking keys, then starting...">
          Start run
        </SubmitButton>
      </div>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
