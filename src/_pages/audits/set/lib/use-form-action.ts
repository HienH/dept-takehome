import {
  startTransition,
  useActionState,
  useState,
  type FormEvent,
} from "react"
import { idleForm, type FormState } from "../model/form-state"

export type FormAction = (
  state: FormState,
  form: FormData,
) => Promise<FormState>

/**
 * Runs a server action from a form's submit event. React resets a form's
 * fields after a `<form action>` finishes, which would wipe the operator's
 * edits when the action refuses them; submitting by hand keeps them.
 * `submitted` is the value of the button pressed last, so the loader can say
 * what that button does.
 */
export function useFormAction(action: FormAction) {
  const [state, dispatch, pending] = useActionState(action, idleForm)
  const [submitted, setSubmitted] = useState<string | null>(null)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // The submitter carries which button was pressed (save or approve).
    const { submitter } = event.nativeEvent as SubmitEvent
    const form = new FormData(event.currentTarget, submitter)
    setSubmitted(submitter?.getAttribute("value") ?? null)
    startTransition(() => dispatch(form))
  }

  return { state, pending, submitted, onSubmit }
}
