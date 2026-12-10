"use client"

import { useId, useRef, useState } from "react"
import { ActionResult } from "@/shared/ui/action-result"
import { Button } from "@/shared/ui/button"
import { FormActions } from "@/shared/ui/form-actions"
import { Panel } from "@/shared/ui/panel"
import { useFormAction } from "../../lib/use-form-action"
import styles from "./write-questions.module.css"
import type { WriteQuestionsProps } from "./write-questions.types"

/**
 * The paid drafting step: nothing is spent until the operator confirms the
 * estimate. Once the set has questions the controls go, but the outcome stays
 * in the same live region, so "Questions written" is still shown and heard.
 */
export function WriteQuestions({
  action,
  estimate,
  drafted,
}: WriteQuestionsProps) {
  const [confirming, setConfirming] = useState(false)
  const { state, pending, onSubmit } = useFormAction(action)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  function cancel() {
    setConfirming(false)
    trigger.current?.focus()
  }

  return (
    <>
      {!drafted && (
        <Panel>
          <div className={styles.box}>
            <p>
              AI writes one question per asked group, with{" "}
              <code>{"{city}"}</code> where the city goes. You then check and
              edit them. Or skip this and write them yourself below.
            </p>
            <FormActions>
              <Button
                ref={trigger}
                variant="secondary"
                aria-expanded={confirming}
                aria-controls={panelId}
                onClick={() => setConfirming(true)}
              >
                Write questions
              </Button>
            </FormActions>
            <form
              id={panelId}
              hidden={!confirming}
              onSubmit={onSubmit}
              className={styles.confirm}
            >
              <p>
                This makes one paid AI call.{" "}
                <strong>Estimated cost: {estimate}</strong>
              </p>
              <FormActions>
                <Button type="submit" disabled={pending}>
                  Confirm and write questions
                </Button>
                <Button variant="secondary" onClick={cancel} disabled={pending}>
                  Cancel
                </Button>
              </FormActions>
            </form>
          </div>
        </Panel>
      )}
      <ActionResult
        pendingText={
          pending ? "Writing questions. This can take a minute..." : null
        }
        failure={state.failure}
        message={state.message}
      />
    </>
  )
}
