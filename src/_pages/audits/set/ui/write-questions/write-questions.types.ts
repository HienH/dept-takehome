import type { FormAction } from "../../lib/use-form-action"

export interface WriteQuestionsProps {
  action: FormAction
  /** The estimated cost of the drafting call, formatted. */
  estimate: string
  /** True once the set has questions from search: only the outcome is left. */
  drafted: boolean
}
