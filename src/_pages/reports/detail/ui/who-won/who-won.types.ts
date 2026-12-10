import type { AuditNames, MetricsFile } from "@/shared/domain"

export interface WhoWonProps {
  brand: AuditNames["brand"]
  baseline: MetricsFile["baseline"]
  whoWonInstead: MetricsFile["whoWonInstead"]
}
