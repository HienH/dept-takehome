import type { AuditNames, MetricsFile } from "@/shared/domain"

export interface TrustedSitesProps {
  brand: AuditNames["brand"]
  /** Counted answers that did not pick the brand: the "of" in each row. */
  total: number
  trustedSites: MetricsFile["trustedSites"]
}
