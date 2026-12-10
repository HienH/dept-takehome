import type { FormState } from "../../model/form-state"

export interface FormStatusProps {
  state: FormState
  /** Shown while the action runs. */
  pendingText: string
  pending: boolean
}
