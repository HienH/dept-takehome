import type { AuditNames } from "@/shared/domain"

/** A business and how many counted answers it got at one step. */
export interface Ranked {
  name: string
  count: number
}

export interface WhoWonProps {
  brand: AuditNames["brand"]
  /** A real question from the audit, to show what the customer asked. */
  exampleQuestion: string
  /** The follow-up the run asked, as saved with its answers. */
  followUpQuestion: string
  /** Counted answers: the "of 46" in every row. */
  total: number
  /** Turn 1: the brand and every other business named, unsorted. */
  named: Ranked[]
  /** Turn 2: the brand and every business picked, unsorted. */
  picked: Ranked[]
}
