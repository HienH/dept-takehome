"use client"

import { useId, useRef, useState } from "react"
import { Button } from "@/shared/ui/button"
import { Panel } from "@/shared/ui/panel"
import { useFormAction } from "../../lib/use-form-action"
import fields from "../field/field.module.css"
import { FormStatus } from "../form-status"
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
            <div className={fields.actions}>
              <Button
                ref={trigger}
                variant="secondary"
                aria-expanded={confirming}
                aria-controls={panelId}
                onClick={() => setConfirming(true)}
              >
                Write questions
              </Button>
            </div>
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
              <div className={fields.actions}>
                <Button type="submit" disabled={pending}>
                  Confirm and write questions
                </Button>
                <Button variant="secondary" onClick={cancel} disabled={pending}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </Panel>
      )}
      <FormStatus
        state={state}
        pending={pending}
        pendingText="Writing questions. This can take a minute..."
      />
    </>
  )
}
