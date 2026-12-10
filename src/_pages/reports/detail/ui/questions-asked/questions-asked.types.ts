import type { AuditNames, Question } from "@/shared/domain"

export interface QuestionsAskedProps {
  city: AuditNames["city"]
  questions: Question[]
  /** Searches a month across the weighted questions: what each weight is a share of. */
  weightedVolume: number
}
