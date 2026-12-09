import type { AuditNames, MetricsFile } from "@/shared/domain"

export interface WhoWonProps {
  brand: AuditNames["brand"]
  whoWonInstead: MetricsFile["whoWonInstead"]
}
