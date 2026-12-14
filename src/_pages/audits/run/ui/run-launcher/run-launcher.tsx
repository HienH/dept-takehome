"use client"

import { useActionState } from "react"
import { formatUsd } from "@/shared/lib/format-number"
import { ActionError } from "@/shared/ui/action-error"
import { FormActions } from "@/shared/ui/form-actions"
import { SubmitButton } from "@/shared/ui/submit-button"
import { resumeRun } from "../../api/resume-run.action"
import type { RunLauncherProps } from "./run-launcher.types"

/** Resumes a stopped run; the button names the cost. */
export function RunLauncher({
  setId,
  city,
  date,
  estimateUsd,
}: RunLauncherProps) {
  const [failure, resumeAction] = useActionState(resumeRun, null)
  return (
    <form action={resumeAction}>
      <input type="hidden" name="setId" value={setId} />
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="date" value={date} />
      <FormActions>
        <SubmitButton pendingLabel="Starting...">
          Resume the run, at most {formatUsd(estimateUsd)}
        </SubmitButton>
      </FormActions>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
