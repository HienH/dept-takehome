"use client"

import { useActionState } from "react"
import { formatUsd } from "@/shared/lib/format-number"
import { ActionError } from "@/shared/ui/action-error"
import { SubmitButton } from "@/shared/ui/submit-button"
import { startCityRun } from "../../api/start-run.action"
import styles from "./start-run-form.module.css"
import type { StartRunFormProps } from "./start-run-form.types"

/** One button that names the cost: the key check, then the run. */
export function StartRunForm({ setId, city, estimateUsd }: StartRunFormProps) {
  const [failure, formAction] = useActionState(startCityRun, null)
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="setId" value={setId} />
      <input type="hidden" name="city" value={city} />
      <p className={styles.note}>
        The key check runs first: format, lint, types, tests and every key in{" "}
        <code>.env.local</code>. Nothing is paid for if it fails.
      </p>
      <div>
        <SubmitButton pendingLabel="Checking keys, then starting...">
          Start the run (at most {formatUsd(estimateUsd)})
        </SubmitButton>
      </div>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
