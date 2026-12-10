import type { SetGroup } from "@/shared/domain"
import type { FormAction } from "../../lib/use-form-action"

/** One asked group and its question from search. */
export interface QuestionRow {
  group: SetGroup
  /** The group's searches as one line, with volumes where known. */
  searches: string
  /** The saved question text, or "" when none is written yet. */
  text: string
}

export interface QuestionsFormProps {
  rows: QuestionRow[]
  /** Saved own questions first, then empty slots up to the limit. */
  own: { id: string; text: string }[]
  action: FormAction
}
