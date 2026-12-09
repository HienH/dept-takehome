import type { AppCheckFile, MetricsFile } from "@/shared/domain"

export interface BookabilityProps {
  bookability: MetricsFile["bookability"]
  /** Null until the app check is filled in. */
  appCheck: AppCheckFile | null
}
