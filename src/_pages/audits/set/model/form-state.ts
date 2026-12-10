/** What a set page form shows after its server action. */
export interface FormState {
  /** Why the action did not go through. */
  error: string | null
  /** A failed script's own output, so the cause is on screen. */
  output: string | null
  /** A short note that the action went through. */
  message: string | null
}

export const idleForm: FormState = { error: null, output: null, message: null }
