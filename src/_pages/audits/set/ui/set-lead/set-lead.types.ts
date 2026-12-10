import type { QuestionSetFile } from "@/shared/domain"

export interface SetLeadProps {
  set: QuestionSetFile
  /** The set this one was copied from, or null for a set made from scratch. */
  original: QuestionSetFile | null
}
