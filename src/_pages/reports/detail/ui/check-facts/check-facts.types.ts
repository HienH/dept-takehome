import type { ReportAnswer } from "@/entities/report"
import type { AuditNames } from "@/shared/domain"

export interface CheckFactsProps {
  brand: AuditNames["brand"]
  answers: ReportAnswer[]
  /** The "What does AI say about booking us?" section on the audit tab. */
  claimsHref: string
}
