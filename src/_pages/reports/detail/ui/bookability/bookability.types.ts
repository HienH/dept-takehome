import type { AppCheckFile, AuditNames, MetricsFile } from "@/shared/domain"

export interface BookabilityProps {
  brand: AuditNames["brand"]
  bookability: MetricsFile["bookability"]
  /** Null until the app check is filled in. */
  appCheck: AppCheckFile | null
}
