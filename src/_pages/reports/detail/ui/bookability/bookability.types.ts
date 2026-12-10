import type { AuditNames, MetricsFile } from "@/shared/domain"

export interface BookabilityProps {
  brand: AuditNames["brand"]
  bookability: MetricsFile["bookability"]
}
