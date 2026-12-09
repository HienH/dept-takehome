import type { AuditNames, MetricsFile } from "@/shared/domain"

export interface BaselineProps {
  audit: AuditNames
  baseline: MetricsFile["baseline"]
}
