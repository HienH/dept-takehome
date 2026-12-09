import type { AuditNames, MetricsFile, RunManifest } from "@/shared/domain"

export interface ScannedProps {
  audit: AuditNames
  manifest: RunManifest
  excluded: MetricsFile["excluded"]
}
