import type { AuditNames, MetricsFile, RunManifest } from "@/shared/domain"

export interface ScannedProps {
  audit: AuditNames
  /** A sample run is built offline at any hour, outside the scan window. */
  sample: boolean
  manifest: RunManifest
  excluded: MetricsFile["excluded"]
}
