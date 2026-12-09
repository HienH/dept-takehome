import type {
  AuditConfig,
  AuditRef,
  MetricsFile,
  RunManifest,
} from "../../shared/domain"

/** COUNT: writes `metrics.json` and `report.json`. No AI. */
export function runCountStage(_input: { audit: AuditConfig; ref: AuditRef }): {
  metrics: MetricsFile
  manifest: RunManifest
} {
  throw new Error("not implemented")
}
