import type { ActionFailure } from "../action-error"

export interface ActionResultProps {
  /** Shown while the action runs; null when it is not running. */
  pendingText: string | null
  failure: ActionFailure | null
  /** A short note that the action went through. */
  message: string | null
}
