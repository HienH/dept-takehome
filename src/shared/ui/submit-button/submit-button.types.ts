import type { ReactNode } from "react"
import type { ButtonVariant } from "../button"

export interface SubmitButtonProps {
  children: ReactNode
  /** Shown while the form's action runs, such as "Getting suggestions...". */
  pendingLabel: string
  variant?: ButtonVariant
  /** Submits this value as `name`, to tell two buttons of one form apart. */
  name?: string
  value?: string
}
