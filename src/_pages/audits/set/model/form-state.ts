import type { ActionFailure } from "@/shared/ui/action-error"

/** What a set page form shows after its server action. */
export interface FormState {
  /** Why the action did not go through, with a failed script's own output. */
  failure: ActionFailure | null
  /** A short note that the action went through. */
  message: string | null
}

export const idleForm: FormState = { failure: null, message: null }
