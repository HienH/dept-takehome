"use client"

import { useActionState } from "react"
import { formatUsd } from "@/shared/lib/format-number"
import { ActionError } from "@/shared/ui/action-error"
import { FormActions } from "@/shared/ui/form-actions"
import { SubmitButton } from "@/shared/ui/submit-button"
import { runPreflight } from "../../api/preflight.action"
import { startRun } from "../../api/start-run.action"
import styles from "./run-launcher.module.css"
import type { RunLauncherProps } from "./run-launcher.types"

/**
 * The key check first; the start button, which names the cost, appears only
 * once it passes. Outside the run window a box must be ticked as well.
 */
export function RunLauncher({
  setId,
  city,
  resumeDate,
  inWindow,
  estimateUsd,
}: RunLauncherProps) {
  const [check, checkAction] = useActionState(runPreflight, null)
  const [failure, startAction] = useActionState(startRun, null)
  return (
    <div className={styles.launcher}>
      <form action={checkAction} className={styles.step}>
        <h3>1. Key check</h3>
        <p>
          Checks format, lint, types and tests, and that every key is in{" "}
          <code>.env.local</code>. Free: no key is used.
        </p>
        <FormActions>
          <SubmitButton
            variant={check?.ok ? "secondary" : "primary"}
            pendingLabel="Checking, this takes a minute..."
          >
            {check ? "Run the key check again" : "Run the key check"}
          </SubmitButton>
        </FormActions>
        {check?.ok && (
          <p role="status" className={styles.passed}>
            Key check passed.
          </p>
        )}
        {check && !check.ok && (
          <ActionError
            failure={{ message: "The key check failed.", output: check.output }}
          />
        )}
      </form>
      <form action={startAction} className={styles.step}>
        <h3>2. {resumeDate ? "Resume" : "Start"}</h3>
        {check?.ok ? (
          <>
            <input type="hidden" name="setId" value={setId} />
            <input type="hidden" name="city" value={city} />
            <input type="hidden" name="date" value={resumeDate ?? ""} />
            {!inWindow && (
              <label className={styles.confirm}>
                <input
                  type="checkbox"
                  name="outsideWindow"
                  value="yes"
                  required
                />
                Start outside the run window anyway. Answers may differ from
                those on a weekday daytime run.
              </label>
            )}
            <FormActions>
              <SubmitButton pendingLabel="Starting...">
                {resumeDate ? "Resume the run" : "Start the run"}, at most{" "}
                {formatUsd(estimateUsd)}
              </SubmitButton>
            </FormActions>
            {failure && <ActionError failure={failure} />}
          </>
        ) : (
          <p className={styles.waiting}>Run the key check first.</p>
        )}
      </form>
    </div>
  )
}
