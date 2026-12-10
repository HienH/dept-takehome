import type { AuditNames, MetricsFile } from "@/shared/domain"

export interface WhyWonProps {
  brand: AuditNames["brand"]
  /** Counted answers that did not pick the brand: the "of" in each row. */
  lost: number
  reasonThemes: MetricsFile["reasonThemes"]
  /** The questions tab. */
  answersPage: string
}
